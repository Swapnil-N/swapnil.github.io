export interface Project {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  github?: string;
  liveUrl?: string;
  featured?: boolean;
}

export const projects: Project[] = [
  {
    slug: "global-entry-notifier",
    title: "Global Entry Appointment Notifier",
    description: "Monitors TSA's Global Entry appointment system and sends real-time notifications when new interview slots open up at your preferred enrollment centers.",
    tags: ["Python", "Automation", "API"],
    github: "https://github.com/Swapnil-N/GEApptNotifier",
    featured: true,
  },
  {
    slug: "personal-website",
    title: "Personal Website",
    description: "This website! Built with Next.js, React Three Fiber, and Tailwind CSS. Features an interactive particle field hero, interactive travel globe, and more.",
    tags: ["Next.js", "React Three Fiber", "Tailwind CSS", "Cloudflare"],
    github: "https://github.com/Swapnil-N/swapnil.github.io",
    featured: true,
  },
  {
    slug: "gobble-gobble",
    title: "Gobble Gobble",
    description: "A Thanksgiving take on Pac-Man: play as a turkey collecting corn while dodging farmers, with power-ups and a global leaderboard.",
    tags: ["React", "TypeScript", "Phaser"],
    github: "https://github.com/Swapnil-N/Gobble-Gobble",
  },
  {
    slug: "series-65-studier",
    title: "Series 65 Studier",
    description: "A study app for the Series 65 exam that installs on your phone like a native app.",
    tags: ["TypeScript", "Vite", "PWA"],
    github: "https://github.com/Swapnil-N/Series-65-Studier",
  },
];
