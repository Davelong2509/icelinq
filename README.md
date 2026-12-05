# IceLinq — v0.1 foundation

A reusable, white-label link-in-bio builder. SavvySphere is a demo configuration, not a hardcoded tenant. No billing, email delivery, or paid APIs are included.

## Run on Windows (PowerShell) or macOS/Linux

Install Node.js 20.9+ (prefer a supported LTS). Clone the repository and run:
```sh
git clone https://github.com/Davelong2509/icelinq.git
cd icelinq
npm install
npm test
npm run dev
```

Open http://localhost:3000. Without environment variables the interactive editor runs in local demo mode and saves to localStorage. The example at `/savvysphere` is a static sample; demo edits do not change that route, and demo traffic is not counted. Example destinations are placeholders. `npm run build` validates the Next.js production build once dependencies are installed.

## Connect Supabase Free

1. Create a dedicated Supabase project (Free). Do not run this initial migration in an unrelated production database.
2. Open SQL Editor and execute `supabase/schema.sql` once. It creates tenants, memberships, private drafts, published pages, daily analytics, a storage bucket, RLS policies and restricted RPCs. Review before executing.
3. In Authentication, disable public sign-ups. Create the initial administrator manually in Authentication > Users with a confirmed email and strong password. Copy the user UUID and execute:
```sql
insert into public.platform_admins(user_id) values ('REPLACE_WITH_ADMIN_USER_UUID');
```
4. Copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the anon or publishable key), and `SUPABASE_SERVICE_ROLE_KEY` (the secret service-role key). The service-role key is server-only. Never prefix it with NEXT_PUBLIC or commit it. Restart the dev server.
5. Sign in as the administrator and create a client workspace. A temporary password at least 12 characters is required; communicate it securely. The client changes it at first login. No email is sent. Password recovery is admin-managed via Supabase Dashboard for now.
6. Enter the real SavvySphere name, slug, branding, approved destinations and contact information; publish. Public URL: `/<slug>`. Edits are autosaved as drafts; enable live publish for automatic public updates or use Publish changes. Use only images suitable for public access; uploaded files use a public asset bucket.

## Analytics

`/api/track` receives view and click events, filters obvious bot user agents and calls a server-only SQL function that increments daily counters. It records page views, individual clicks, traffic-source buckets, device buckets and QR-attributed visits. No raw IP addresses or visitor identifiers are stored. The dashboard has 7/30/90-day filters, totals, per-link performance, chart, traffic/device breakdown and daily CSV export. Counts are approximate: blocked JS, browser restrictions, bots and spoofing can affect them. Embedded video playback is not tracked. Clicking a destination does not prove it loaded or led to a conversion. Clicks/view is not a unique visitor conversion rate. Add durable rate limiting, stricter event validation, privacy review and abuse monitoring before wide public release. Unique visitor estimates, geography, browser/OS details and comparison periods are not yet implemented.

## Deploy

Import this repository into a compatible Next.js host, set the same three environment variables in the host dashboard, and deploy. Vercel Hobby is for personal, non-commercial use; use it for testing only if eligible. For client production, choose a host/plan whose terms allow commercial use and verify current free-tier limits and Next.js support (e.g. Netlify or Cloudflare with the required adapter). No domain purchase required for a provider URL. Multi-domain tenant routing is not implemented; the current public route is path-based.

## Release status

Implemented source: responsive editor with 12 theme presets, 3 layouts, fonts, colors, background and button settings, 7 block types, drag reorder and keyboard-accessible move buttons, thumbnails and image upload, schedules, local undo, JSON import/export, QR sharing, tenant-aware login and admin onboarding, draft and publish persistence, public rendering and basic first-party analytics. Database and deployment are not provisioned by the source itself. Theme preview uses the same renderer as public pages. Demo sample links are illustrative. Next.js runtime and Supabase integration must be tested after installation.

Next milestones: full integration and RLS tests with two tenants, persistent version history, improved analytics and rate limiting, client suspension/reset tools, custom-domain mapping and verification, asset quotas/cleanup, richer blocks, and accessibility/browser testing. Do not treat this foundation as a production-audited release.
