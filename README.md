# swapnil.github.io

My personal website: resume, travels, projects, a contact form, and a private family tree.

**Live:** https://swapnil-website.swapnil-napuri.workers.dev

## How it works

Everything runs on one Cloudflare Worker.

- **Public pages** are built by Next.js into plain files in `out/` and served as static assets. No server code runs for them.
- **The family tree** is a static page that loads its data from `/api/family-tree`, a small API in `worker/` backed by a Cloudflare D1 database. Cloudflare Access handles sign-in.
- **The contact form** posts to a Google Form.

```
content/      Text and data: trips (MDX), projects, resume, "currently"
src/          Next.js pages and components
worker/       Family tree API
migrations/   D1 database schema
public/       Files served as they are, including response headers (_headers)
```

## Development

Needs Node 22.12 or later.

```bash
npm install
npm run dev
```

To work on the family tree, also run the API locally:

```bash
cp .dev.vars.example .dev.vars
npx wrangler d1 migrations apply DB --local
npm run build && npm run dev:worker
```

`npm run dev` forwards `/api` to it.

| Command | What it does |
|---|---|
| `npm run lint` / `npm run typecheck` / `npm test` | Checks |
| `npm run preview` | Build and serve exactly as Cloudflare will |
| `npm run deploy` | Build, deploy, and apply database migrations |

## Updating content

- **Trip:** add `content/travel/<slug>.mdx`. The timeline, globe, sitemap and "Last trip" card all read from it. `shortTitle` is optional and is used on cards.
- **Project, job or "currently":** edit `projects.ts`, `resume.ts` or `now.ts` in `content/`.
- **Resume PDF:** replace `public/Swapnil_Napuri_Resume.pdf`.

## Setting up Cloudflare

1. `npx wrangler login`, then `npm run deploy`. The first deploy creates the database.
2. In the Cloudflare dashboard, open **Zero Trust > Access controls > Applications** and create a self-hosted application for the site's hostname, with the paths `/family-tree` and `/api/family-tree`. Add a policy that allows the email addresses of the people who may see the tree.
3. Copy the application's audience (AUD) tag and set the three secrets:

   ```bash
   npx wrangler secret put ACCESS_TEAM_DOMAIN   # https://<team>.cloudflareaccess.com
   npx wrangler secret put ACCESS_AUD
   npx wrangler secret put EDITOR_EMAILS        # comma-separated; everyone else is read-only
   ```

Until all of this is done the API refuses every request, so nothing is exposed by a half-finished setup.

If a custom domain is added, update `src/lib/site.ts` and the Access application.

### Importing the old family tree

The `people` and `relationships` tables have the same columns as the old Supabase ones. Export them as SQL inserts and run `npx wrangler d1 execute DB --remote --file <file>`. Keep that file out of this public repo.
