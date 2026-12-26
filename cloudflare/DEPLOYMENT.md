# Cloudflare deployment — Sarthak Portfolio
Use Node.js 24+ and npm. This package retains the original Node + SQLite server for local use and adds a separate Cloudflare Workers runtime. The React frontend, CRM interface, project/journey/photography designs and content remain shared.

## New Cloudflare account / first deployment
1. Create or sign in to your Cloudflare account. In the dashboard enable Workers and R2 (R2 may require billing activation; check that you understand the free allowances and overage charges). Create a free workers.dev account subdomain if prompted. You do not need to buy a domain.
2. Extract this ZIP directly into a new folder. Open PowerShell there.
3. Run:
   ```powershell
   npm ci
   npx wrangler login
   npm run cf:setup
   ```
4. Review the Cloudflare account printed by Wrangler. The setup command asks for explicit confirmation before creating resources, creates a D1 database and R2 bucket, updates the placeholder database ID in wrangler.jsonc, applies two migrations, builds the frontend, and deploys the Worker. If a resource name already exists, confirm it belongs to this portfolio before reusing it. For a different name, edit wrangler.jsonc before setup.
5. For a NEW database, choose YES when setup asks to generate an admin password. A 256-bit cryptographically random password is generated locally, stored only as a salted digest in D1 and printed once in your own terminal. Save it privately in a password manager. The default admin user ID is the ADMIN_USERNAME value in wrangler.jsonc. Until you initialize the admin, login is locked. To initialize later: `npm run cf:admin-key`. To rotate a generated key: `npm run cf:admin-key -- --rotate` (this logs out all sessions). For a manually chosen conventional password instead, use `npx wrangler secret put INITIAL_ADMIN_PASSWORD` (12–128 chars) and log in once, then delete the bootstrap secret. Conventional passwords use scrypt and may exceed the Free CPU limit; generated high-entropy credentials avoid that expensive verification without weakening existing password hashing. CRM password changes to conventional passwords continue using scrypt.
6. Wrangler prints the actual free HTTPS address, typically `https://sarthak-portfolio.<your-account>.workers.dev`. The admin panel is `/admin`, health endpoint `/api/health`. This is Workers, not Pages, because it uses a combined backend and static asset service. A custom domain is optional.
7. Optional: `npx wrangler secret put GITHUB_TOKEN` for GitHub API quotas and contributions. Use a narrowly scoped token. Missing external API data is handled by the existing UI.

## Keep existing local content and media
If you have modified your portfolio in the prior local version, stop the local server and make a consistent SQLite backup (old project: `npm run backup -- ./portfolio-backup.sqlite`). Do not lose the original data directory.
For a brand-new D1 target, run:
```powershell
npm ci
npx wrangler login
npm run cf:setup -- --prepare-only
npm run cf:import-sqlite -- "C:\path\to\portfolio-backup.sqlite" --confirm-fresh-target
npm run cf:deploy
```
The importer refuses a target with admin/media/inbox/audit data or changed seed content. It copies content IDs (including archived entries), single-admin salted hash, inbox, media originals and thumbnails, and audit history. Existing /media IDs stay valid. Sessions and rate limits intentionally reset. If the old database did not contain an admin, run npm run cf:admin-key after deploy. If a migrated scrypt verifier hits the Free CPU limit, rotate to a generated admin key using npm run cf:admin-key -- --rotate. Do not run migration against a live, previously edited database. If a partial R2 upload fails, the latest source backup stays intact; inspect private R2 objects and retry before serving traffic. The importer does not automatically delete existing data on the source.
For a fresh install without user modifications, skip import; the included D1 seed contains the original bundled portfolio.

## Local verification (no cloud account needed)
```powershell
npm ci
npm run cf:migrate:local
```
Create a local file `.dev.vars` with `INITIAL_ADMIN_PASSWORD="your-unique-test-password"` (never commit it).
```powershell
npm run cf:dev
```
Open the URL printed by Wrangler (usually localhost:8787). Local D1/R2 state lives under .wrangler, separate from actual cloud data.
Alternatively run the existing local Node server: `npm run build` then `npm start`. That server uses local SQLite, not cloud D1.

## Deploy code updates
After initial deployment and configured real database ID:
```powershell
npm run cf:migrate
npm run cf:deploy
```
D1 migrations are recorded once; normal redeploys do not reset data. Run schema migrations only when new migration files exist. A private GitHub repository may be connected via Cloudflare dashboard Workers Builds. Set the build command to `npm run cf:build` and deploy command to `npx wrangler deploy`; keep wrangler.jsonc with the real D1 ID and R2 bucket in your repository, never include dev variables, backups or API tokens. Dashboard integration requires account/repo authorization and is not automatically configured by this ZIP. Do not run database initialization from every build.

## Backup
In CRM use full JSON export or module ZIP export for smaller datasets. To back up larger deployments, pause admin edits and uploads, then:
```powershell
npm run cf:backup
```
The private backup folder contains D1 SQL and individual R2 media files. It includes admin salted password hash/contact data; keep it private and encrypted. D1 and R2 are not a single atomic snapshot. Restore to a separate verified target first. Do not use SQL replacement against live data without a recovery plan.

## Free plan trade-offs and verification
- Static files serve directly from Cloudflare; dynamic public HTML adds live SEO metadata; D1 stores structured content and R2 stores original files/variants. This avoids Render-style idle boot delays. Cloudflare's Workers Free plan limits request count, CPU time, subrequests, memory and database operations; R2 has monthly included allowances and charges above them. 100% uptime is not guaranteed.
- Existing per-file max 5 MB. Cloudflare ZIP imports accept up to 20 distinct media paths per package, up to 25 MB ZIP / 40 MB expanded with original file signatures and validation; ZIP exports and whole JSON exports are bounded to 40 media objects and ~20 MB loaded content to stay within Worker request limits. Split large imports and exports; CLI backup has no one-request limitation. Very large or highly compressed files, expensive scrypt password verification and external GitHub requests can exceed Free CPU/subrequest quotas. Real-world load testing on the deployed free plan is still required. Do not weaken password hashing to meet a compute limit; use smaller media batches or consider Workers Paid if necessary.
- R2 objects are written before a D1 transactional batch publishes records. A failed/ambiguous D1 operation can leave orphaned private objects; it does NOT intentionally publish half-imported metadata. Database and object storage cannot be one transaction. Delete only verified unreferenced objects. Media is publicly readable via /media IDs just like the original portfolio; never upload sensitive private documents there.
- Worker performance panel shows runtime, storage and sample health request, not fake process-wide Node metrics; account-wide traffic/CPU analytics are available in Cloudflare dashboard.
- Verification performed: production asset/Worker dry-run bundle, D1 migrations, local Wrangler Workerd D1 and R2 runtime smoke tests, Node mock-binding integration test (auth, CRM, PDF, ZIP preview/import/export, bulk delete, backup, cross-origin protection). This does not prove actual production free-tier CPU/quotas or live URL; account access is needed for deployment and final verification.
- References: https://developers.cloudflare.com/workers/platform/limits/ ; https://developers.cloudflare.com/d1/platform/limits/ ; https://developers.cloudflare.com/r2/pricing/ ; https://developers.cloudflare.com/workers/configuration/routing/workers-dev/
