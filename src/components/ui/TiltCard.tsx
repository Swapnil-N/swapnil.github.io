'use client';

import type { MouseEvent, ReactNode } from 'react';

const MAX_TILT = 6;

function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
  if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
  const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  card.style.transform = `perspective(1000px) rotateX(${-y * MAX_TILT}deg) rotateY(${x * MAX_TILT}deg)`;
}

/** A card that leans towards the mouse. */
export default function TiltCard({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = '';
      }}
      className={`transition-transform duration-150 ${className}`}
    >
      {children}
    </div>
  );
}
