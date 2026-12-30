'use client';

import { useState } from 'react';
import { Background, Controls, MiniMap, ReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { AnimatePresence } from 'framer-motion';
import type { Person, Relationship } from '@/types/family';
import { layoutTree } from './layout';
import PersonDetailPanel from './PersonDetailPanel';
import PersonNode from './PersonNode';

const nodeTypes = { person: PersonNode };

interface Props {
  people: Person[];
  relationships: Relationship[];
}

export default function FamilyTreeView({ people, relationships }: Props) {
  const [selected, setSelected] = useState<Person | null>(null);
  const [{ nodes, edges }] = useState(() => layoutTree(people, relationships));

  if (people.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <div className="text-6xl mb-4">🌳</div>
        <h2 className="font-heading text-2xl font-bold mb-2">No family members yet</h2>
        <p className="text-muted max-w-md">People will show up here once they&apos;re added.</p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <ReactFlow
        defaultNodes={nodes}
        defaultEdges={edges}
        onNodeClick={(_, node) => setSelected(node.data.person)}
        nodeTypes={nodeTypes}
        nodesConnectable={false}
        deleteKeyCode={null}
        style={{ colorScheme: 'dark' }}
        fitView
        minZoom={0.3}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="var(--color-border)" gap={20} />
        <Controls showInteractive={false} />
        <MiniMap
          bgColor="var(--color-surface)"
          nodeColor="var(--color-primary)"
          maskColor="rgba(0, 0, 0, 0.2)"
        />
      </ReactFlow>

      <AnimatePresence>
        {selected && (
          <PersonDetailPanel
            key={selected.id}
            person={selected}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
