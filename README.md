# Alternate Era

Alternate Era's public website runs on [Nuxt 4](https://nuxt.com/docs/4.x/getting-started/introduction). Use a Node version supported by `package.json` (Node 24 LTS recommended) and `bun install --frozen-lockfile` to reproduce the committed dependencies.

## Setup

Make sure to install the dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm run dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm run build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm run preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

Set `NUXT_APP_SECRET` to a random secret of at least 32 characters in Vercel
before deploying. Nuxt OG Image uses it to sign generated image URLs. Use
`bunx nuxt-og-image generate-secret` to create a value.

## Minecraft applications

The SMP is paused. `.nuxtignore` disables the page and application endpoint.
The configuration below is for when applications reopen.

The `/minecraft` page uses these environment variables:

```bash
NUXT_PUBLIC_DISCORD_INVITE_URL=https://discord.gg/your-invite
MINECRAFT_APPLICATION_DESTINATION=https://your-form-or-webhook-endpoint.example/applications
MINECRAFT_EMAIL_PROVIDER=your-provider-name
DISCORD_MINECRAFT_APPLICATION_WEBHOOK=https://discord.com/api/webhooks/...
MAILERLITE_API_TOKEN=...
MAILERLITE_GROUP_ID=...
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=...
SUPABASE_MINECRAFT_APPLICATION_EMAILS_TABLE=minecraft_application_emails
```

Configure at least one application delivery target: `DISCORD_MINECRAFT_APPLICATION_WEBHOOK` or `MINECRAFT_APPLICATION_DESTINATION`. `MINECRAFT_APPLICATION_DESTINATION` must accept a JSON `POST`. `MAILERLITE_API_TOKEN` and `MAILERLITE_GROUP_ID` are required only when email opt-ins should be sent to MailerLite.

Duplicate applications are blocked with Supabase. Run `supabase/minecraft_application_emails.sql` in Supabase, then set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env` and Vercel. Reapply the SQL to existing installations to enable row-level security and remove public table access. If you use a custom table, apply the same permissions to that table. The table stores a SHA-256 hash of the normalized email, not the raw email address. Keep private values in `.env` and Vercel environment variables; never commit them.
