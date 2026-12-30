import {
  RELATIONSHIP_TYPES,
  type PersonInput,
  type RelationshipInput,
} from '../src/types/family';

export class BadRequest extends Error {}

const MAX_LENGTH = { first_name: 100, last_name: 100, photo_url: 2000, bio: 5000 };

function record(input: unknown): Record<string, unknown> {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new BadRequest('Expected a JSON object');
  }
  return input as Record<string, unknown>;
}

function text(input: Record<string, unknown>, key: keyof typeof MAX_LENGTH): string | null {
  const value = input[key];
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') throw new BadRequest(`${key} must be text`);
  const trimmed = value.trim();
  if (trimmed.length > MAX_LENGTH[key]) throw new BadRequest(`${key} is too long`);
  return trimmed || null;
}

function date(input: Record<string, unknown>, key: string): string | null {
  const value = input[key];
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const parsed = new Date(`${value}T00:00:00Z`);
    // Comparing back catches dates that roll over, such as 30 February.
    if (!Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value)) return value;
  }
  throw new BadRequest(`${key} must be a valid YYYY-MM-DD date`);
}

export function parsePerson(body: unknown): PersonInput {
  const input = record(body);
  const first_name = text(input, 'first_name');
  if (!first_name) throw new BadRequest('First name is required');

  const photo_url = text(input, 'photo_url');
  if (photo_url && !/^https:\/\//i.test(photo_url)) {
    throw new BadRequest('Photo URL must start with https://');
  }

  const birth_date = date(input, 'birth_date');
  const death_date = date(input, 'death_date');
  if (birth_date && death_date && death_date < birth_date) {
    throw new BadRequest('Death date is before birth date');
  }

  return {
    first_name,
    last_name: text(input, 'last_name'),
    birth_date,
    death_date,
    photo_url,
    bio: text(input, 'bio'),
  };
}

export function parseRelationship(body: unknown): RelationshipInput {
  const { person_id, related_person_id, relationship_type } = record(body);
  if (typeof person_id !== 'string' || typeof related_person_id !== 'string' || !person_id || !related_person_id) {
    throw new BadRequest('Both people are required');
  }
  if (person_id === related_person_id) {
    throw new BadRequest('A person cannot be related to themselves');
  }
  const type = RELATIONSHIP_TYPES.find((t) => t === relationship_type);
  if (!type) throw new BadRequest('Invalid relationship type');
  return { person_id, related_person_id, relationship_type: type };
}
