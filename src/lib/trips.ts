import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const CONTENT_DIR = path.join(process.cwd(), 'content', 'travel');

export interface Trip {
  slug: string;
  title: string;
  /** Used on cards; the detail page shows the full title. */
  shortTitle: string;
  startDate: string;
  endDate: string;
  excerpt: string;
  tags: string[];
  locations: { name: string; lat: number; lng: number }[];
  content: string;
}

function readTrip(file: string): Trip {
  const { data, content } = matter(fs.readFileSync(path.join(CONTENT_DIR, file), 'utf-8'));
  for (const key of ['title', 'startDate', 'endDate', 'excerpt', 'locations']) {
    if (!data[key]) throw new Error(`content/travel/${file} is missing "${key}"`);
  }
  return {
    slug: file.replace(/\.mdx$/, ''),
    title: data.title,
    shortTitle: data.shortTitle ?? data.title,
    startDate: data.startDate,
    endDate: data.endDate,
    excerpt: data.excerpt,
    tags: data.tags ?? [],
    locations: data.locations,
    content,
  };
}

/** Every trip, newest first. Runs at build time only. */
export function getTrips(): Trip[] {
  return fs
    .readdirSync(CONTENT_DIR)
    .filter((file) => file.endsWith('.mdx'))
    .map(readTrip)
    .sort((a, b) => b.startDate.localeCompare(a.startDate));
}
