import type { Metadata } from 'next';
import FamilyTree from '@/components/family-tree/FamilyTree';

export const metadata: Metadata = {
  title: 'Family Tree — Swapnil Napuri',
  robots: { index: false },
};

export default function FamilyTreePage() {
  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="font-heading text-4xl md:text-5xl font-bold mb-2">Family Tree</h1>
        <p className="text-muted">Zoom, pan, and select people for details.</p>
      </div>
      <FamilyTree />
    </div>
  );
}
