import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { compileMDX } from 'next-mdx-remote/rsc';
import { formatDateRange } from '@/lib/dates';
import { getTrips } from '@/lib/trips';

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getTrips().map(({ slug }) => ({ slug }));
}

async function findTrip(params: Props['params']) {
  const { slug } = await params;
  return getTrips().find((trip) => trip.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const trip = await findTrip(params);
  return { title: `${trip.title} — Swapnil Napuri`, description: trip.excerpt };
}

export default async function TripPage({ params }: Props) {
  const trip = await findTrip(params);
  const { content } = await compileMDX({ source: trip.content });

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <Link href="/travel" className="text-primary hover:underline mb-6 inline-block">
        &larr; Back to travels
      </Link>
      <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4">{trip.title}</h1>
      <p className="text-muted mb-2">{formatDateRange(trip.startDate, trip.endDate)}</p>
      <div className="flex gap-2 mb-8">
        {trip.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-primary/10 text-primary text-xs px-3 py-1">
            {tag}
          </span>
        ))}
      </div>
      <article className="prose prose-invert prose-lg max-w-none prose-headings:font-heading prose-headings:text-foreground prose-p:text-muted prose-a:text-primary">
        {content}
      </article>
    </div>
  );
}
