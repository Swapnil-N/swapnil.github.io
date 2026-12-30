CREATE TABLE people (
  id TEXT PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT,
  birth_date TEXT,
  death_date TEXT,
  photo_url TEXT,
  bio TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE relationships (
  id TEXT PRIMARY KEY,
  person_id TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  related_person_id TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL
    CHECK (relationship_type IN ('parent', 'child', 'spouse', 'sibling')),
  CHECK (person_id <> related_person_id),
  UNIQUE (person_id, related_person_id, relationship_type)
);

CREATE INDEX relationships_related_person_id ON relationships (related_person_id);
