import type { FamilyTree, PersonInput, RelationshipInput } from '@/types/family';

export class SignInRequired extends Error {
  constructor() {
    super('Your session has ended. Reload the page to sign in again.');
  }
}

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`/api/family-tree${path}`, {
    method,
    // Cloudflare Access redirects to its login page once a session expires.
    redirect: 'manual',
    ...(body !== undefined && {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  });
  if (response.type === 'opaqueredirect' || response.status === 401) throw new SignInRequired();

  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new Error(data?.error ?? 'Something went wrong. Please try again.');
  }
  return data as T;
}

export const getFamilyTree = () => request<FamilyTree>('');
export const createPerson = (person: PersonInput) => request('/people', 'POST', person);
export const updatePerson = (id: string, person: PersonInput) => request(`/people/${id}`, 'PUT', person);
export const deletePerson = (id: string) => request(`/people/${id}`, 'DELETE');
export const createRelationship = (relationship: RelationshipInput) =>
  request('/relationships', 'POST', relationship);
export const deleteRelationship = (id: string) => request(`/relationships/${id}`, 'DELETE');
