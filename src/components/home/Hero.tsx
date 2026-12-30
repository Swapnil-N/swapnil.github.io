'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion } from 'framer-motion';
import AnimatedText from '@/components/ui/AnimatedText';

const ParticleField = dynamic(() => import('@/components/three/ParticleField'), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-gradient-to-b from-[#1a0a2e] to-surface" />,
});

export default function Hero() {
  return (
    <section className="relative h-screen overflow-hidden">
      <ParticleField />
      <AnimatedText />

      {/* CTA buttons in hero */}
      <div className="absolute inset-0 z-10 flex items-end justify-center pb-24 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="flex flex-col items-center gap-6 pointer-events-auto"
        >
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/about"
              className="rounded-xl bg-primary text-white font-medium py-3 px-8 hover:opacity-90 transition-opacity text-center"
            >
              View my resume
            </Link>
            <Link
              href="/travel"
              className="rounded-xl border border-border text-foreground font-medium py-3 px-8 hover:border-primary hover:text-primary transition-colors text-center"
            >
              See my travels
            </Link>
          </div>

          {/* Scroll indicator */}
          <motion.svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-muted pointer-events-none"
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M6 9l6 6 6-6" />
          </motion.svg>
        </motion.div>
      </div>
    </section>
  );
}
