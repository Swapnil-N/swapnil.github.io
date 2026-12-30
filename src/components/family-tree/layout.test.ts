import { expect, it } from 'vitest';
import type { Person, Relationship } from '../../types/family';
import { layoutTree } from './layout';

const people = ['mum', 'dad', 'kid', 'sis'].map((id) => ({ id, first_name: id }) as Person);
const link = (
  person_id: string,
  relationship_type: Relationship['relationship_type'],
  related_person_id: string,
): Relationship => ({ id: crypto.randomUUID(), person_id, relationship_type, related_person_id });

it('draws every relationship type once, with parents above children', () => {
  const { nodes, edges } = layoutTree(people, [
    link('mum', 'parent', 'kid'),
    link('kid', 'child', 'mum'),
    link('kid', 'child', 'dad'),
    link('mum', 'spouse', 'dad'),
    link('dad', 'spouse', 'mum'),
    link('sis', 'sibling', 'kid'),
  ]);
  expect(edges.map((e) => e.id).sort()).toEqual([
    'parent:dad:kid',
    'parent:mum:kid',
    'sibling:kid:sis',
    'spouse:dad:mum',
  ]);
  const y = (id: string) => nodes.find((n) => n.id === id)!.position.y;
  expect(y('mum')).toBeLessThan(y('kid'));
  expect(y('dad')).toBeLessThan(y('kid'));
});
