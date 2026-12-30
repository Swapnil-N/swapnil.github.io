import type { FamilyTree, Person, Relationship } from '../src/types/family';
import { getUserEmail, isEditor, type AccessEnv } from './access';
import { BadRequest, parsePerson, parseRelationship } from './validate';

export interface Env extends AccessEnv {
  DB: D1Database;
}

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

const error = (message: string, status: number) => json({ error: message }, status);

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new BadRequest('Invalid JSON');
  }
}

async function getTree(db: D1Database, canEdit: boolean): Promise<Response> {
  const [people, relationships] = await db.batch([
    db.prepare(
      `SELECT id, first_name, last_name, birth_date, death_date, photo_url, bio
       FROM people ORDER BY first_name, last_name`,
    ),
    db.prepare('SELECT id, person_id, related_person_id, relationship_type FROM relationships'),
  ]);
  const tree: FamilyTree = {
    people: people.results as Person[],
    relationships: relationships.results as Relationship[],
    canEdit,
  };
  return json(tree);
}

async function savePerson(db: D1Database, body: unknown, id?: string): Promise<Response> {
  const p = parsePerson(body);
  const values = [p.first_name, p.last_name, p.birth_date, p.death_date, p.photo_url, p.bio];

  if (!id) {
    const newId = crypto.randomUUID();
    await db
      .prepare(
        `INSERT INTO people (first_name, last_name, birth_date, death_date, photo_url, bio, id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(...values, newId)
      .run();
    return json({ id: newId }, 201);
  }

  const { meta } = await db
    .prepare(
      `UPDATE people SET first_name = ?, last_name = ?, birth_date = ?, death_date = ?,
         photo_url = ?, bio = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
    )
    .bind(...values, id)
    .run();
  return meta.changes ? json({ id }) : error('Person not found', 404);
}

async function createRelationship(db: D1Database, body: unknown): Promise<Response> {
  const r = parseRelationship(body);
  const id = crypto.randomUUID();
  try {
    await db
      .prepare(
        `INSERT INTO relationships (id, person_id, related_person_id, relationship_type)
         VALUES (?, ?, ?, ?)`,
      )
      .bind(id, r.person_id, r.related_person_id, r.relationship_type)
      .run();
  } catch (e) {
    const message = String(e);
    if (message.includes('UNIQUE constraint')) return error('That relationship already exists', 409);
    if (message.includes('FOREIGN KEY constraint')) return error('Person not found', 404);
    throw e;
  }
  return json({ id }, 201);
}

async function remove(db: D1Database, table: 'people' | 'relationships', id: string): Promise<Response> {
  const { results } = await db.prepare(`DELETE FROM ${table} WHERE id = ? RETURNING id`).bind(id).all();
  return results.length ? json({ id }) : error('Not found', 404);
}

export async function handleApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const match = url.pathname.match(/^\/api\/family-tree(?:\/(people|relationships)(?:\/([\w-]+))?)?$/);
  if (!match) return error('Not found', 404);

  const email = await getUserEmail(request, env);
  if (!email) return error('Sign in required', 401);
  const canEdit = isEditor(email, env);

  const [, table, id] = match as [string, 'people' | 'relationships' | undefined, string | undefined];
  const { method } = request;

  if (!table) {
    return method === 'GET' ? getTree(env.DB, canEdit) : error('Method not allowed', 405);
  }

  if (!canEdit) return error('You have read-only access', 403);
  // Access signs people in with a cookie, so refuse writes started by other sites.
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin && url.hostname !== 'localhost') return error('Forbidden', 403);

  if (method === 'DELETE' && id) return remove(env.DB, table, id);
  if (table === 'people' && ((method === 'POST' && !id) || (method === 'PUT' && id))) {
    return savePerson(env.DB, await readJson(request), id);
  }
  if (table === 'relationships' && method === 'POST' && !id) {
    return createRelationship(env.DB, await readJson(request));
  }
  return error('Method not allowed', 405);
}

export default {
  async fetch(request, env) {
    try {
      return await handleApi(request, env);
    } catch (e) {
      if (e instanceof BadRequest) return error(e.message, 400);
      console.error(e);
      return error('Something went wrong', 500);
    }
  },
} satisfies ExportedHandler<Env>;
