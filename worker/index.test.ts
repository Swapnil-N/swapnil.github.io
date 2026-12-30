import fs from 'node:fs';
import { exportJWK, generateKeyPair, SignJWT, createLocalJWKSet, type JWTVerifyGetKey } from 'jose';
import { getPlatformProxy, type PlatformProxy } from 'wrangler';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { getUserEmail, isEditor } from './access';
import worker, { type Env } from './index';

const EDITOR = 'editor@example.com';
const TEAM = 'https://team.cloudflareaccess.com';
const AUD = 'audience';
const BASE = 'http://localhost/api/family-tree';

let proxy: PlatformProxy<Env>;
let env: Env;

beforeAll(async () => {
  proxy = await getPlatformProxy<Env>({ persist: false, envFiles: [] });
  const migration = fs.readFileSync('migrations/0001_family_tree.sql', 'utf-8');
  for (const statement of migration.split(';').filter((s) => s.trim())) {
    await proxy.env.DB.prepare(statement).run();
  }
});
afterAll(() => proxy.dispose());

beforeEach(async () => {
  env = { DB: proxy.env.DB, DEV_USER_EMAIL: EDITOR, EDITOR_EMAILS: EDITOR };
  await env.DB.prepare('DELETE FROM people').run();
});

function call(path = '', method = 'GET', body?: unknown, using = env, url = BASE) {
  const request = new Request(url + path, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return worker.fetch(request as never, using) as Promise<Response>;
}

async function addPerson(first_name: string): Promise<string> {
  const response = await call('/people', 'POST', { first_name });
  expect(response.status).toBe(201);
  return ((await response.json()) as { id: string }).id;
}

async function tree() {
  return (await (await call()).json()) as {
    people: Record<string, unknown>[];
    relationships: Record<string, unknown>[];
    canEdit: boolean;
  };
}

describe('access', () => {
  const site = 'https://site.example.com/api/family-tree';
  const accessEnv = { ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD };
  let keys: JWTVerifyGetKey;
  let sign: (claims?: { iss?: string; aud?: string; exp?: string }) => Promise<string>;

  beforeAll(async () => {
    const { publicKey, privateKey } = await generateKeyPair('RS256');
    keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), kid: 'k', alg: 'RS256' }] });
    sign = ({ iss = TEAM, aud = AUD, exp = '1h' } = {}) =>
      new SignJWT({ email: 'Me@Example.com' })
        .setProtectedHeader({ alg: 'RS256', kid: 'k' })
        .setIssuer(iss)
        .setAudience(aud)
        .setExpirationTime(exp)
        .sign(privateKey);
  });

  const emailFor = (token?: string, using: object = accessEnv) =>
    getUserEmail(
      new Request(site, { headers: token ? { 'Cf-Access-Jwt-Assertion': token } : {} }),
      using,
      keys,
    );

  it('accepts a valid token', async () => {
    expect(await emailFor(await sign())).toBe('me@example.com');
  });

  it('rejects missing, forged, expired and misdirected tokens', async () => {
    expect(await emailFor()).toBeNull();
    expect(await emailFor('a.b.c')).toBeNull();
    expect(await emailFor(await sign({ exp: '-1h' }))).toBeNull();
    expect(await emailFor(await sign({ aud: 'other' }))).toBeNull();
    expect(await emailFor(await sign({ iss: 'https://evil.cloudflareaccess.com' }))).toBeNull();
  });

  it('refuses everyone until Access is configured', async () => {
    expect(await emailFor(await sign(), {})).toBeNull();
  });

  it('ignores the development user outside localhost', async () => {
    expect((await call('', 'GET', undefined, env, site)).status).toBe(401);
  });

  it('treats an empty editor list as nobody', () => {
    expect(isEditor('', {})).toBe(false);
    expect(isEditor(EDITOR, {})).toBe(false);
    expect(isEditor(EDITOR, { EDITOR_EMAILS: `x@y.z, ${EDITOR.toUpperCase()}` })).toBe(true);
  });
});

describe('family tree API', () => {
  it('lets readers look but not edit', async () => {
    const reader = { ...env, DEV_USER_EMAIL: 'reader@example.com' };
    const response = await call('', 'GET', undefined, reader);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(((await response.json()) as { canEdit: boolean }).canEdit).toBe(false);
    expect((await call('/people', 'POST', { first_name: 'A' }, reader)).status).toBe(403);
    expect((await call('/people/x', 'DELETE', undefined, reader)).status).toBe(403);
  });

  it('creates, updates and deletes people', async () => {
    const id = await addPerson(' Ada ');
    const update = { first_name: 'Ada', last_name: 'L', birth_date: '1950-12-10' };
    expect((await call(`/people/${id}`, 'PUT', update)).status).toBe(200);
    expect((await tree()).people).toMatchObject([{ id, ...update, bio: null }]);
    expect((await call(`/people/${id}`, 'DELETE')).status).toBe(200);
    expect((await call(`/people/${id}`, 'DELETE')).status).toBe(404);
    expect((await call(`/people/${id}`, 'PUT', update)).status).toBe(404);
  });

  it('rejects invalid people', async () => {
    for (const bad of [
      null,
      {},
      { first_name: '  ' },
      { first_name: 'A', birth_date: '2020-02-30' },
      { first_name: 'A', birth_date: '2020-01-02', death_date: '2020-01-01' },
      { first_name: 'A', photo_url: 'javascript:alert(1)' },
    ]) {
      expect((await call('/people', 'POST', bad)).status).toBe(400);
    }
  });

  it('manages relationships and removes them with a person', async () => {
    const [a, b] = [await addPerson('A'), await addPerson('B')];
    const link = { person_id: a, related_person_id: b, relationship_type: 'parent' };
    expect((await call('/relationships', 'POST', link)).status).toBe(201);
    expect((await call('/relationships', 'POST', link)).status).toBe(409);
    expect((await call('/relationships', 'POST', { ...link, person_id: 'nobody' })).status).toBe(404);
    expect((await call('/relationships', 'POST', { ...link, person_id: b })).status).toBe(400);
    expect((await call('/relationships', 'POST', { ...link, relationship_type: 'pet' })).status).toBe(400);
    await call(`/people/${a}`, 'DELETE');
    expect((await tree()).relationships).toEqual([]);
  });

  it('returns 404 and 405 for unknown routes and methods', async () => {
    expect((await call('/nope')).status).toBe(404);
    expect((await call('/people', 'PATCH', {})).status).toBe(405);
  });
});
