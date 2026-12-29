# EstateX

A real estate marketplace: visitors search homes, save favourites and send enquiries, and agents manage listings from a workspace.

**Live demo:** https://estatex-hakuri-kenzo.vercel.app

This is a portfolio project. The homes, prices and people are fictional, and the photos are stock images from [Unsplash](https://unsplash.com/license).

## Features

- Homepage search written as a sentence, with a live count of matching homes
- Filters for price, type, country, bedrooms and free text, all kept in the page address so a search can be shared
- Property pages with a gallery, enlarged view, keyboard controls and similar homes
- Saved homes, without an account
- Enquiry form with validation and a preferred visit date
- Agent workspace: overview, enquiry inbox with statuses, and add, edit and delete for listings
- Loading, empty and error states, keyboard access and reduced-motion support

## Stack

Next.js 16 (App Router, static export), TypeScript, Tailwind CSS 4, Framer Motion, Lucide, Supabase (optional), Playwright.

## Run it locally

Needs Node.js 20.9 or later.

```zsh
git clone https://github.com/Hakuri-Kenzo/estatex.git
cd estatex
npm install
npm run dev
```

Open http://localhost:3000. No environment variables are needed: the demo keeps its data in your browser.

On a laptop with 8 GB of memory, run one project's dev server at a time.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run check` | Lint, type check and production build |
| `npm run preview` | Serve the finished build from `out/` |
| `npm test` | Browser tests against the build (first time: `npx playwright install chromium`) |
| `npm run seed:sql` | Rebuild `supabase/seed.sql` from the sample data |

## How it is organised

```
src/app          pages
src/components   interface, with admin/ and shared ui/
src/lib          data layer, search, forms, sample data
supabase         schema, access rules and seed data
tests            browser tests
```

`src/lib/collection.ts` is the core idea: one interface over two stores. With no keys set it reads and writes the browser's local storage. With Supabase keys it talks to Postgres. No component knows which is in use.

## Connect Supabase (optional)

Demo mode needs no backend. To share data between visitors and require staff to sign in:

1. Create a free project at [supabase.com](https://supabase.com).
2. In the SQL editor, run `supabase/migrations/0001_schema.sql`, then `supabase/seed.sql`.
3. Under Authentication, turn off public sign-ups, then add a user for yourself.
4. Make that user staff by running this with the user's ID:
   ```sql
   insert into public.staff (user_id) values ('PASTE-USER-ID');
   ```
5. Copy `.env.example` to `.env.local` and add the project URL and the **publishable (anon)** key. Never use the secret or `service_role` key in this app.
6. For the live site, add the same two variables in Vercel under Settings, Environment Variables, then redeploy.

Row level security enforces access in the database: anyone can view homes and send an enquiry, and only people in the `staff` table can read enquiries or change listings.

## Deploy

The build is a folder of static files (`out/`), so any static host works.

- **Vercel (used for the live demo):** import the repository. `vercel.json` sets the framework and security headers. Every push to `main` redeploys.
- **Netlify:** build command `npm run build`, publish directory `out`.
- **Cloudflare Pages:** build command `npm run build`, output directory `out`.
- **GitHub Pages:** set `NEXT_PUBLIC_BASE_PATH=/estatex` when building, then publish `out`.

Vercel's free Hobby plan is for personal, non-commercial use. A site built for a paying client needs a paid Vercel plan or another host. Free Supabase projects pause after a period without activity and can be resumed from the dashboard.

## Limits of the demo

- In demo mode each visitor has their own copy of the data, and enquiries are not emailed to anyone.
- Photos are added by link. File upload would need Supabase Storage.
- Homes added after the build use `/properties/view/?id=...`, because a static site only pre-builds the sample pages.

## Look after it

- Update packages monthly with `npm outdated` and `npm update`, then run `npm run check && npm test`.
- Keep TypeScript on 6.0 until `eslint-config-next` supports 7.
- Sample homes live in `src/lib/seed.ts`. Run `npm run seed:sql` after changing them.
