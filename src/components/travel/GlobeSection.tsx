'use client';

import dynamic from 'next/dynamic';
import type { Pin } from '@/components/three/GlobeScene';

const GlobeScene = dynamic(() => import('@/components/three/GlobeScene'), {
  ssr: false,
  loading: () => (
    <div className="h-full bg-gradient-to-b from-[#1a1a4e] to-surface" />
  ),
});

export default function GlobeSection({ pins }: { pins: Pin[] }) {
  return <GlobeScene pins={pins} />;
}
