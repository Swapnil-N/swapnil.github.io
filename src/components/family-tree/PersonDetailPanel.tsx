import { motion } from 'framer-motion';
import { formatDate } from '@/lib/dates';
import type { Person } from '@/types/family';
import PersonAvatar, { fullName } from './PersonAvatar';

interface Props {
  person: Person;
  onClose: () => void;
}

export default function PersonDetailPanel({ person, onClose }: Props) {
  return (
    <motion.aside
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="absolute top-0 right-0 h-full w-80 max-w-full bg-surface border-l border-border shadow-2xl overflow-y-auto z-40 p-6"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 p-2 text-muted hover:text-foreground transition-colors"
        aria-label="Close detail panel"
      >
        ✕
      </button>

      <div className="flex flex-col items-center text-center gap-4 mt-4">
        <PersonAvatar person={person} size="lg" />
        <h2 className="font-heading text-xl font-bold">{fullName(person)}</h2>
        <div className="text-sm text-muted">
          {person.birth_date && <p>Born {formatDate(person.birth_date)}</p>}
          {person.death_date && <p>Died {formatDate(person.death_date)}</p>}
        </div>
      </div>

      {person.bio && (
        <p className="mt-6 text-sm leading-relaxed whitespace-pre-line">{person.bio}</p>
      )}
    </motion.aside>
  );
}
