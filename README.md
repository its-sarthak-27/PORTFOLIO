# Sarthak Portfolio — Clean performance update

Original green-blue light/dark portfolio, frontend and SQLite CRM. Skills and Contact were redesigned by request; the other existing sections retain their design and transitions. Photography has a dedicated archive and old Gallery routes redirect to it. No third-party image assets were added.

## Start
Requirements: Node.js 24 or newer and npm.
Extract the ZIP, open the portfolio folder, and run:

    npm ci
    npm start

Public site: http://localhost:3000
CRM: http://localhost:3000/admin

A built dist directory is included. For code changes run npm run build, then restart. The build generates Brotli and Gzip assets. Use npm run dev for development.

## Keep your existing data
Before upgrading, stop your old server and back up its data folder. Copy the complete data folder containing portfolio.sqlite (and any WAL/SHM files if present after clean shutdown) into this project, or point DATA_DIR to the durable location. Run npm run backup -- ./backup.sqlite for a consistent SQLite backup. Do not copy a live database without its WAL or overwrite custom content with the seed.

On a fresh installation the original administrator bootstrap credentials are preserved (the password is stored as a salted hash). Change the initial password from CRM Security as soon as possible. The single-admin system, image uploads, archive/restore, contact inbox, backups and manual edit actions are retained. No database or node_modules directory is shipped in the ZIP.

Existing gallery entries sharing an image with Photography are not duplicated. Unique legacy gallery images are copied to Photography once, with original records retained in the old database for recovery; no existing user media is destroyed. Old /gallery and /art-gallery URLs forward to /photography. Any custom Photography items remain intact. The bundled photography records reuse existing user-provided media; replace them with your real photos from the CRM whenever desired.

The contact form is controlled by CRM Contact settings and submits to the inbox. Removed social/mail/resume/hire shortcuts only from Contact, as requested. Global profile and navbar resume/social settings remain. No new resume document was supplied; upload your real PDF from CRM if needed.

## Performance and design
- Tech Universe uses static orbital rings, branded circular technology icons, and the same CRM data: five default categories and 25 skills. Long custom skill lists and mobile naturally scroll rather than clipping.
- The Contact form is a compact two-column desktop layout and stacked mobile layout.
- Preserve existing entrance and hover transitions, photography compositor animation, and section/navigation restoration.
- Simplified static paint layers, moved to near-viewport decorative rendering, removed redundant background particles, decreased heavy blur, improved contrast and text size, compacted project/journey/photography headings, bounded caches.
- A new admin Performance page displays process runtime statistics. The public /api/health endpoint is available for uptime checks.
- Cloudflare and local laptop profiling instructions are in docs/DEPLOYMENT-AND-PERFORMANCE.md.

## Test
Run npm run build and npm test with INITIAL_ADMIN_PASSWORD and TEST_ADMIN_PASSWORD set to the same test-only password in the shell. The tests use an isolated temporary database.
See docs/VERIFICATION.md for observed checks, measured artifacts and benchmark limitations.

## Latest CRM: JSON imports and header typography
Open Admin → any editable website/content module → Import JSON. Download its field template, upload one or several JSON files, or paste JSON. List modules accept a single object, an array of objects, or an object containing an array under the module key, records, or items. Select archive if desired. Validate & preview, review the count, then Import records. New list items receive unique IDs; settings modules accept one object and update only its supplied fields. Unknown fields, wrong types, invalid URLs, and duplicate page section keys are rejected atomically. Limits: 500 records and 2 MB; media is still uploaded through the Media Library or referenced by URL.
Example Skills JSON:
```json
[
  {"title":"React Native","category":"Frontend","type":"Framework"},
  {"title":"Redis","category":"Databases","type":"Cache"}
]
```
Admin → Header includes Navbar name font size (14–26 px) and subtitle font size (10–16 px). Mobile sizes are capped to fit the navigation. Existing saved headers without these fields use 19 px and 11 px defaults.

## Universal media packages (CRM)
Open **Admin → module → Import JSON / ZIP**. Existing JSON upload and paste work unchanged.
Choose a ZIP, click **Validate & preview**, and then **Import records**. No media or records are written during preview; final validation and media/content storage are atomic. Enable **Update matching titles (ZIP only)** for an exact case-insensitive title match; this preserves omitted fields and prevents duplicate records when there is a unique match. Otherwise list imports add records. Profile/settings imports update the singleton.

The ZIP must contain exactly one root manifest: `manifest.json` (recommended), `<module>.json` or `records.json`. Example:

```json
{"version":1,"section":"projects","records":[{"title":"My Project","image":"images/cover.webp","gallery":["images/cover.webp","images/detail.png"],"live":"https://example.com"}]}
```

Place referenced assets inside the ZIP at their exact relative paths. Profile: image/aboutImage/resume; Projects: image/gallery; Certificates: image/certificateUrl; Achievements: image; Journey: certificate; Photography: image. The existing gallery migration remains Photography, not a second module. Remote HTTPS links and existing local URL references are retained; remote content is never fetched. Internal media are stored in SQLite under stable `/media/<id>` URLs, so use persistent DATA_DIR across deployment. Existing media with identical MIME/bytes are reused. Only JPG, PNG, WebP and PDF files are accepted in ZIPs; image fields require image formats. For ZIP imports pre-optimize images (the individual-file picker still generates resized WebP variants). Limits: 25 MB archive, 40 MB expanded data, 5 MB each file, 500 records, 2 MB manifest, 501 archive entries. No archive is extracted onto the filesystem. ZIP paths, lengths, CRC, file signatures and schema are checked. Do not upload sensitive documents intended to remain private: the portfolio's existing /media URLs serve public assets.

Use **Export media ZIP** for a media-bearing module to export content and referenced SQLite media; resolvable bundled image assets are included, and unavailable built-in aliases or external URLs are preserved as references. Import the exported ZIP in the same module. Use the existing full JSON backup for complete database backup or exports larger than the ZIP limit.

## Visual refinements and certificate workflow
- All home-section intersections share a 1 px softly fading green divider and a common edge color in both themes. The dark identity is retained; light mode uses blue, lavender, mint, peach and pink surfaces with readable ink colors.
- Projects, Journey, Photography and the home section headings use more generous line height, letter spacing, margins and body-copy rhythm.
- Journey has a dedicated **Certifications** filter and certificate search. Signed-in administrators see **Add certificate**, which opens the authenticated Certificates editor directly. Visitors cannot modify records.
- Uploaded PDFs open inline in a new tab; **Download** explicitly requests an attachment. Images can also be viewed/downloaded. For third-party document links the remote provider decides whether it permits download.
- Select multiple content items in any list module and click **Delete selected**. The action requires confirmation, is admin-only, validates all record IDs and runs in one transaction. Media is not automatically removed; unused assets remain available in Media library.
- **SEO & appearance → Social share / SEO image** can replace the default branded 1200×630 PNG. The server renders Open Graph and Twitter metadata with absolute URLs. Set APP_BASE_URL to your public origin when deploying behind a reverse proxy. The SK favicon replaces the legacy starter icon.
- The ZIP includes the rebuilt dist directory, source and tests, but no SQLite database, node_modules or personal credentials. Keep your existing persistent DATA_DIR when updating.

## Photography archive
- One clean archive, without redundant All/Photography tabs. Search remains available by title, description, category or year.
- Responsive masonry layout: four desktop, three tablet and two mobile columns. Real image proportions are preserved, with responsive WebP assets and lazy loading. Select a photo to open the existing keyboard-accessible full image viewer.
- This release ZIP extracts directly to the project root (package.json is at the top level). Keep the existing data folder when updating.

## Cloudflare deployment (free Workers subdomain)
See **cloudflare/DEPLOYMENT.md** for the complete Cloudflare Workers + D1 + R2 setup, database/media migration and backup. Run `npm ci`, `npx wrangler login`, then `npm run cf:setup` for an empty cloud account/project. The original Node/SQLite local workflow remains available. The configuration contains a placeholder D1 ID and must be connected to your own account before deploying.
#   P O R T F O L I O  
 