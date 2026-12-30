import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';

export interface AccessEnv {
  /** e.g. https://your-team.cloudflareaccess.com */
  ACCESS_TEAM_DOMAIN?: string;
  /** Audience tag of the Access application */
  ACCESS_AUD?: string;
  /** Comma-separated emails allowed to edit; everyone else is read-only */
  EDITOR_EMAILS?: string;
  /** Local development only */
  DEV_USER_EMAIL?: string;
}

// Reused between requests so the signing keys stay cached.
const keySets = new Map<string, JWTVerifyGetKey>();

function keysFor(teamDomain: string): JWTVerifyGetKey {
  let keys = keySets.get(teamDomain);
  if (!keys) {
    keys = createRemoteJWKSet(new URL('/cdn-cgi/access/certs', teamDomain));
    keySets.set(teamDomain, keys);
  }
  return keys;
}

/** Returns the signed-in user's email, or null if the request isn't authenticated. */
export async function getUserEmail(
  request: Request,
  env: AccessEnv,
  keys?: JWTVerifyGetKey,
): Promise<string | null> {
  if (env.DEV_USER_EMAIL && new URL(request.url).hostname === 'localhost') {
    return env.DEV_USER_EMAIL.toLowerCase();
  }

  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;

  try {
    const { payload } = await jwtVerify(token, keys ?? keysFor(env.ACCESS_TEAM_DOMAIN), {
      issuer: env.ACCESS_TEAM_DOMAIN,
      audience: env.ACCESS_AUD,
      algorithms: ['RS256'],
    });
    return typeof payload.email === 'string' ? payload.email.toLowerCase() : null;
  } catch {
    return null;
  }
}

export function isEditor(email: string, env: AccessEnv): boolean {
  return (env.EDITOR_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email);
}
