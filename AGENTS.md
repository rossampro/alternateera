# Alternate Era

This is the Nuxt 4 website for Alternate Era, an alternative hip-hop project
and community. It includes music and artist content, recent YouTube videos,
and a newsletter signup. The Minecraft community SMP is currently paused.
Production is `https://alternateera.com`; `/store` redirects to Printify.

## Working in this repo

- Use a Node.js version supported by `package.json` (prefer Node 24 LTS) and
  Bun. Update the committed `bun.lock` when changing dependencies.
- `bun install --frozen-lockfile` installs dependencies and runs `nuxt prepare`
  via `postinstall`. Use `bun run dev` for local development and `bun run build`
  for a production build. `bun run preview` previews that build.
- This is an SSR site and uses Nitro API routes. `bun run generate` exists, but
  a static-only deployment cannot serve the form or YouTube APIs.
- There are no dedicated lint or test scripts. Build and smoke-test the routes
  you change; use staging credentials or mocked providers for form submissions.
  `.pre-commit-config.yaml` defines a GitGuardian secret-scanning hook.

## Repo map

- `pages/` owns `/` and `/about`; `layouts/default.vue` and
  `components/` hold shared layout and UI. The newsletter form is
  `components/contactform.vue`.
- `.nuxtignore` keeps the paused `/minecraft` page and its application endpoint
  out of builds. To reopen the SMP, restore both routes and the navigation,
  and remove the `/minecraft` `noindex` rule in `nuxt.config.ts`.
- `assets/app.css` and `tailwind.config.ts` contain styling and theme setup
  (Tailwind CSS and daisyUI). `composables/` holds shared site links and featured
  artist data; `public/` contains assets served at the site root.
- `nuxt.config.ts` configures modules, SEO, site metadata, redirects, and runtime
  settings. Vercel is the deployment environment documented in `README.md`.
- `server/api/youtube.ts` and `server/api/youtube-shorts.ts` feed the homepage.
  They use the private `YOUTUBE_API_KEY` and `YOUTUBE_CHANNEL_ID` settings.
- `server/api/newsletter.post.ts` sends signups to MailerLite.
  `server/api/minecraft-application.post.ts` uses Supabase to reserve a
  normalized email hash before delivering to a configured webhook and uses
  MailerLite for optional email signup. `server/utils/spam.ts` contains the
  shared form checks. `supabase/minecraft_application_emails.sql` sets up the
  deduplication table.

## Configuration and data

- See `README.md` and `nuxt.config.ts` for environment variable names. Keep
  provider keys and webhook URLs in server-only runtime config, local ignored
  env files, or Vercel environment settings. Production OG image URLs require a
  private `NUXT_APP_SECRET`. `NUXT_PUBLIC_DISCORD_INVITE_URL` is intentionally
  public.
- The Minecraft form collects personal information. Avoid logging submissions,
  adding unreviewed destinations, or changing deduplication in a way that drops
  existing reservations. Preserve explicit opt-in for newsletter subscriptions.
