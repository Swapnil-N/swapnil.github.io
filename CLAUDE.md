@AGENTS.md

Personal website for Swapnil Napuri. See README.md for the architecture, commands and setup.

- The site is only about Swapnil. Client sites and demos live in their own repos.
- **Static export**: no server actions, route handlers, middleware or request-time rendering. Server code goes in `worker/`.
- **This repo is public**: family data lives in D1 and email addresses in Worker secrets, never in the repo.
- `worker/` verifies the Cloudflare Access token itself and must keep failing closed when it isn't configured.
- Trips come only from the MDX files in `content/travel/`, read by `src/lib/trips.ts`.
- Dates are `YYYY-MM-DD` strings. Format them with `src/lib/dates.ts`; `new Date(x).toLocaleDateString()` is a day off in US time zones.
- **Tailwind v4**: no config file. Colours are variables in `globals.css`; use tokens such as `text-primary`, not `text-[var(--color-primary)]`.
- Dark mode only.
- Three.js components are loaded with `dynamic(..., { ssr: false })`.
- Fonts are self-hosted with `next/font/local`.
- Before pushing: `npm run lint && npm run typecheck && npm test && npm run build`.
