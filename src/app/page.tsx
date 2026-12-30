import CurrentlySection from '@/components/home/CurrentlySection';
import Hero from '@/components/home/Hero';
import { getTrips } from '@/lib/trips';

export default function Home() {
  const [lastTrip] = getTrips();

  return (
    <div className="min-h-screen">
      <Hero />

      {/* Currently section */}
      <section className="relative z-10 bg-surface py-20">
        <CurrentlySection lastTrip={{ slug: lastTrip.slug, title: lastTrip.shortTitle }} />
      </section>

      {/* About Me */}
      <section className="relative z-10 bg-surface py-16">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-center mb-8">
            About Me
          </h2>
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-lg text-muted leading-relaxed mb-6">
              I&apos;m Swapnil — a Forward Deployed Engineer by day and an experience maxer by nature.
              When I&apos;m not building AI-powered tools, you&apos;ll find me chasing adventures around the world,
              hitting the slopes, or exploring a new city&apos;s food scene.
            </p>
            <p className="text-lg text-muted leading-relaxed mb-6">
              I&apos;ve traveled to over 15 countries and counting, from hiking volcanoes in Guatemala to
              celebrating Carnival in Rio. I believe life is about collecting experiences, not things.
            </p>
            <p className="text-lg text-muted leading-relaxed">
              Born and raised in New Jersey, Rutgers alum, now calling New York City home.
              I speak Kannada, Hindi, and enough French to order coffee.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
