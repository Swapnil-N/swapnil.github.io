import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import { getTrips } from '@/lib/trips';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...['', '/travel', '/projects', '/about', '/contact'].map((path) => ({ url: `${SITE_URL}${path}` })),
    ...getTrips().map((trip) => ({ url: `${SITE_URL}/travel/${trip.slug}`, lastModified: trip.endDate })),
  ];
}
