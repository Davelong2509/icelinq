# IceLinq Premium — v0.2

A reusable, white-label link-in-bio builder. SavvySphere is a demo configuration, not a hardcoded tenant. No billing, email delivery, or paid APIs are included.

## Run on Windows (PowerShell) or macOS/Linux

Install Node.js 20.9+ (prefer a supported LTS). Clone the repository and run:
```sh
git clone --branch icelinq-premium https://github.com/Davelong2509/icelinq.git
cd icelinq
npm install
npm test
npm run dev
```

Open http://localhost:3000. Without environment variables the interactive editor runs in local demo mode and saves to localStorage. The example at `/savvysphere` is a static sample; demo edits do not change that route, and demo traffic is not counted. Example destinations are placeholders. `npm run build` validates the Next.js production build once dependencies are installed.

## Connect Supabase Free

1. Create a dedicated Supabase project (Free). Do not run this initial migration in an unrelated production database.
2. Open SQL Editor and execute `supabase/schema.sql` once, then `supabase/hardening.sql` and `supabase/health.sql`. It creates tenants, memberships, private drafts, published pages, daily analytics, a storage bucket, RLS policies and restricted RPCs. Review before executing.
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

## Free availability monitoring

The database migration creates a read-only readiness RPC that returns only a boolean. It does not insert records or increment analytics. A scheduled GitHub Actions workflow checks it every six hours using a standard Linux runner, no third-party actions, and a publishable key only. Add the repository Actions secret `SUPABASE_PUBLISHABLE_KEY` (use the `sb_publishable_` key, never a service-role or secret key). The workflow targets the IceLinq project URL, has bounded network retries and timeouts, and fails visibly when the database or configuration is unavailable. Run it manually once in Actions to validate the configuration. Standard public-repository runners are free; if you make the repository private, stay within its included minutes and disable paid overages. GitHub can disable schedules on inactive public repositories after 60 days; check the workflow's enabled state periodically. Supabase may still pause free projects after low activity; this is monitoring, not a guarantee against pausing.

The deployed application also exposes `GET /api/health` with HTTP 200 or 503 and no private details. Public pages always query current published data first. On transient upstream failures (timeout/network, 429 or 5xx), a previously fetched published snapshot can be served for up to five minutes from the last successful fetch, per warm server instance (64 entries maximum). Successful unpublish/not-found responses and nonretryable API failures clear the cached snapshot. No shared durable cache is provisioned, so cold starts, instance changes, or longer outages can show a friendly retry screen instead. During a database outage, recently unpublished content could remain visible for the short fallback window; do not rely on instant takedowns during outages. Images hosted on an unavailable storage service may not load. Analytics may be lost during outages; no fake events are generated. Admin edits and authentication still need a working database. Restore paused projects from the Supabase dashboard. Do not use this as an uptime SLA.

Run `npm test` for model and fallback tests and `npm run build` before deployment.

## Premium branch and deployment isolation

**Do not merge this branch into main.** Main is the independently deployed SavvySphere Cloudflare Worker. Deploy `icelinq-premium` as a new, separate Next.js project with production branch `icelinq-premium`; never attach it to the SavvySphere deployment or reuse its public URL. The restored app contains no Cloudflare integration. Disable Cloudflare preview builds for this branch in the existing Worker if needed; main remains unchanged. Vercel Hobby is eligible personal/noncommercial testing only; select a compliant plan/host for client production.

Use the existing IceLinq Supabase project `aphqauzpnjrnvlfwnbgn`, with its existing admin/workspaces. Configure the three variables in .env.example privately on the new deployment. The premium migration `supabase/premium.sql` is already applied to this project; only run it once for a fresh installation after base schema, hardening and health SQL. Existing Supabase data is retained; the separate SavvySphere Worker data is not migrated.

New features: 20 themes, FAQ blocks, spotlight and pulse emphasis, device-specific destinations, optional campaign redirect to an active external link, non-overwriting outbound UTM parameters, SEO and social metadata, 30 recent publication snapshots with draft restore, 365-day/custom/all-recorded-history insights, traffic/device/link filters and detailed CSV export. Campaign redirect and analytics require client JavaScript; redirects are disabled when the public snapshot is served from the transient fallback cache. Reports cap at 100,000 aggregate rows per query. No unique visitor, city/country, billing, AI, external marketing integration or protected-link PIN features are implemented. The version history is tenant-scoped through RLS; restoring never automatically republishes. No additional paid APIs introduced.

Supabase Free can still pause after inactivity; the existing SavvySphere site does not rely on it, but Premium public pages do. The previous optional scheduled health workflow only runs on the default branch in GitHub, so it will not run automatically while main contains the standalone Worker. Do not claim always-on availability. Verify production build, tenant login, publication, uploads, analytics, routing and version restore after deploying.

The premium branch also includes an unpublish control and a push-triggered GitHub Actions build/test workflow. The workflow has no database secrets and runs a demo-mode build. Runtime credentials still need to be configured on the new hosting project. Do not use the existing Cloudflare Worker for Premium.

## v0.3 immersive design studio
Open **Profile → Header studio**: Classic, Hero, Banner, Cutout, Shape. Hero is an edge-to-edge profile photo with adjustable fade, crop, zoom, height and monochrome treatment. Banner supports a separate cover image. Cutout requires an already-transparent PNG/WebP; it does not remove backgrounds automatically. Shape has five frame choices. A distinct title logo can replace or accompany the name; title and bio have independent fonts, colours and sizes. All changes use the same public renderer in the live preview.

Appearance adds patterned wallpapers, gradient angle, image positioning and overlay, custom page width/padding, button radius, opacity, shadow, border, font/weight/alignment and thumbnail controls. Link presentation is independently classic, compact or featured. Social blocks can become a row of icons above or below links. Share has customizable QR colours with a contrast safeguard. Existing Supabase JSON documents remain compatible; no migration or new environment variables required. Existing 2 MB image upload limit remains. No video wallpaper, automated image cutout, external font services, stickers or paid AI integrations in this release. Only `icelinq-premium` is upgraded. Do not merge into main.

## v0.4 Creative studio
- Profile → Stickers & overlays: seven built-in decorative symbols plus custom transparent artwork. Up to eight header overlays with position, size, colour, rotation and opacity controls. They are decorative, noninteractive and clipped to the header.
- Links → Gallery: up to 12 images per block, grid or swipeable carousel, aspect ratio, columns, captions, alt text and reorder controls. Galleries are non-link content and do not record navigation clicks.
- Appearance → Design recommendations: automatically analyses the selected existing profile/banner/title logo/wallpaper photo when accessible; local file analysis is private and does not upload the file. Up to six dominant colours and three coordinated design suggestions. One click applies styling, preserving content. This is deterministic colour analysis and design rules, not generative AI. External images need CORS access; use a local photo if blocked.
- Share → QR centre logo: upload a separate brand mark or reuse the profile/title logo. PNG export, high error correction with a small central logo, contrast checking, and a four-module quiet zone. If the source image cannot be read, the app exports an unbranded code with a warning. Scan-test on actual devices before printing; branding can affect readability.
- Existing 2 MB Supabase image upload limit applies, local palette analysis supports files up to 10 MB. New fields use existing JSON storage, no schema change, new secrets or paid services required. Premium branch only. 

## v0.5 Arctic Minimal
The premium platform shell uses the approved crystal-link emblem (optimized WebP) with a dark, readable text wordmark. Login, workspace hub, editor, analytics and mobile navigation share a cool neutral design system; advanced controls are grouped in expandable sections. Small screens have separate Edit page and Live preview views. The client page renderer and saved theme settings are unchanged. No new dependencies or infrastructure. The browser tab icon uses the same emblem. Main remains the standalone SavvySphere deployment.
