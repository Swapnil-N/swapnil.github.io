import type { Metadata } from 'next';
import { getTrips } from '@/lib/trips';
import { formatDateRange } from '@/lib/dates';
import TripTimeline from '@/components/travel/TripTimeline';
import PageTransition from '@/components/layout/PageTransition';
import GlobeSection from '@/components/travel/GlobeSection';

export const metadata: Metadata = {
  title: 'Travel — Swapnil Napuri',
  description: 'Trips and adventures around the world.',
};

export default function TravelPage() {
  const trips = getTrips();
  const globePins = trips.flatMap((trip) => trip.locations);

  return (
    <PageTransition>
      <div className="min-h-screen">
        {/* Globe Section */}
        <section className="relative h-[60vh] md:h-[70vh] mb-12">
          <div className="absolute inset-0">
            <GlobeSection pins={globePins} />
          </div>
          <div className="relative z-10 flex items-end justify-center h-full pb-8 pointer-events-none">
            <h1 className="font-heading text-4xl md:text-6xl font-bold">
              Travels
            </h1>
          </div>
        </section>

        {/* Timeline Section */}
        <section className="max-w-5xl mx-auto px-6 pb-20">
          <TripTimeline
            trips={trips.map(({ slug, shortTitle, startDate, endDate, excerpt }) => ({
              slug,
              title: shortTitle,
              dates: formatDateRange(startDate, endDate),
              excerpt,
            }))}
          />
        </section>
      </div>
    </PageTransition>
  );
}
