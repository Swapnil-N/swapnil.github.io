export const RELATIONSHIP_TYPES = ['parent', 'child', 'spouse', 'sibling'] as const;

export interface PersonInput {
  first_name: string;
  last_name: string | null;
  birth_date: string | null;
  death_date: string | null;
  photo_url: string | null;
  bio: string | null;
}

export interface Person extends PersonInput {
  id: string;
}

/** Reads as "person is the <type> of related person". */
export interface RelationshipInput {
  person_id: string;
  related_person_id: string;
  relationship_type: (typeof RELATIONSHIP_TYPES)[number];
}

export interface Relationship extends RelationshipInput {
  id: string;
}

export interface FamilyTree {
  people: Person[];
  relationships: Relationship[];
  canEdit: boolean;
}
