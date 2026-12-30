'use client';

import { motion } from 'framer-motion';
import TiltCard from '@/components/ui/TiltCard';
import { skills, type Skill } from '@content/resume';

const categoryColors: Record<string, string> = {
  Languages: 'bg-primary/20 text-primary',
  Frameworks: 'bg-secondary/20 text-secondary',
  Cloud: 'bg-accent/20 text-accent',
  Tools: 'bg-muted/30 text-foreground',
};

function SkillCard({
  skill,
  index,
}: {
  skill: Skill;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: 'easeOut' }}
      className={skill.featured ? 'col-span-2' : ''}
    >
      <TiltCard className="rounded-xl border border-border p-4 text-center h-full">
        <span
          className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mb-2 ${
            categoryColors[skill.category] ?? ''
          }`}
        >
          {skill.category}
        </span>
        <p className="font-bold text-lg">{skill.name}</p>
      </TiltCard>
    </motion.div>
  );
}

export default function SkillsVisualization() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {skills.map((skill, i) => (
        <SkillCard key={skill.name} skill={skill} index={i} />
      ))}
    </div>
  );
}
