import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { PersonNodeType } from './layout';
import PersonAvatar, { fullName } from './PersonAvatar';

const handleClass = '!bg-primary !w-3 !h-3 !border-2 !border-surface';

function lifespan(birth: string | null, death: string | null): string | null {
  const born = birth?.slice(0, 4);
  const died = death?.slice(0, 4);
  if (died) return `${born ?? '?'} – ${died}`;
  return born ? `b. ${born}` : null;
}

function PersonNode({ data: { person } }: NodeProps<PersonNodeType>) {
  const years = lifespan(person.birth_date, person.death_date);
  return (
    <div className="rounded-xl border border-border bg-surface shadow-lg px-4 py-3 min-w-[180px] cursor-pointer hover:border-primary transition-colors">
      <Handle type="target" position={Position.Top} className={handleClass} />
      <div className="flex items-center gap-3">
        <PersonAvatar person={person} size="sm" />
        <div>
          <p className="font-heading font-semibold text-sm leading-tight">{fullName(person)}</p>
          {years && <p className="text-xs text-muted">{years}</p>}
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className={handleClass} />
    </div>
  );
}

export default memo(PersonNode);
