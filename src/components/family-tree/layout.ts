import dagre from '@dagrejs/dagre';
import type { Edge, Node } from '@xyflow/react';
import type { Person, Relationship } from '@/types/family';

export type PersonNodeType = Node<{ person: Person }, 'person'>;

const NODE_WIDTH = 200;
const NODE_HEIGHT = 100;

const EDGE_STYLES = {
  parent: { stroke: 'var(--color-primary)', strokeWidth: 2 },
  spouse: { stroke: 'var(--color-accent)', strokeWidth: 2, strokeDasharray: '5 5' },
  sibling: { stroke: 'var(--color-muted)', strokeWidth: 1.5, strokeDasharray: '2 4' },
};

export function layoutTree(
  people: Person[],
  relationships: Relationship[],
): { nodes: PersonNodeType[]; edges: Edge[] } {
  const graph = new dagre.graphlib.Graph();
  graph.setDefaultEdgeLabel(() => ({}));
  graph.setGraph({ rankdir: 'TB', nodesep: 80, ranksep: 120 });
  for (const person of people) {
    graph.setNode(person.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }

  // "A is the child of B" is the same line as "B is the parent of A", so both
  // are drawn parent to child, once.
  const edges = new Map<string, Edge>();
  for (const { person_id, related_person_id, relationship_type } of relationships) {
    const isChild = relationship_type === 'child';
    const type = isChild ? 'parent' : relationship_type;
    let [source, target] = isChild ? [related_person_id, person_id] : [person_id, related_person_id];
    // Spouses and siblings have no direction, so A–B and B–A are one line too.
    if (type !== 'parent' && source > target) [source, target] = [target, source];

    // Only parent links decide which generation someone is placed in.
    if (type === 'parent') graph.setEdge(source, target);
    const id = `${type}:${source}:${target}`;
    edges.set(id, { id, source, target, type: 'smoothstep', style: EDGE_STYLES[type] });
  }

  dagre.layout(graph);

  const nodes = people.map((person): PersonNodeType => {
    const { x = 0, y = 0 } = graph.node(person.id) as { x?: number; y?: number };
    return {
      id: person.id,
      type: 'person',
      data: { person },
      position: { x: x - NODE_WIDTH / 2, y: y - NODE_HEIGHT / 2 },
    };
  });

  return { nodes, edges: [...edges.values()] };
}
