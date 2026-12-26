# Deployment and performance

## Local Windows profiling (Chrome)
The development environment cannot run Chrome on your physical Lenovo laptop. For a reproducible local test:

1. Install Node 24+, open the extracted portfolio directory, run npm ci and npm start.
2. Open http://localhost:3000 in Chrome. Close other heavy tabs and turn off unrelated browser extensions.
3. DevTools > Performance: start recording, scroll Home → About → Skills → Projects → Journey → Coding Activity → Photography → Contact, stop recording. Inspect long tasks, frame timing and layout/paint activity. Repeat three times with the same speed and viewport. Compare with the old ZIP under identical conditions.
4. DevTools > Lighthouse: select Desktop and Performance, Accessibility, Best Practices, SEO, run the navigation audit. Repeat Mobile. Alternatively, in a separate terminal with Chrome installed and Internet available:
   npx --yes lighthouse http://localhost:3000/ --preset=desktop --output=html --output-path=./lighthouse-desktop.html
5. DevTools > Memory: use heap snapshots before and after repeatedly opening and closing the photography viewer and navigating back. Trigger garbage collection and compare retained DOM nodes/listeners. A short sample cannot establish that no leak exists.
6. Admin > Performance shows request count, recent average/P95 response delay, errors, event-loop delay, heap and RSS, bounded static/external cache and uptime. It is server-process monitoring, not frontend visitor tracking or an external alerting service.

## Cloudflare CDN
An actual Cloudflare deployment needs your domain/zone and an HTTPS Node origin. Deploy the Node app and its persistent DATA_DIR first (the SQLite backend cannot run as a static-only Cloudflare Pages upload). Connect the custom domain to the origin and proxy its DNS record through Cloudflare. Use Full (strict) with a valid origin TLS certificate, and set COOKIE_SECURE=true in the Node host.

Use Cache Rules with origin Cache-Control respected:
- Eligible for cache: GET/HEAD and starts_with(http.request.uri.path, "/assets/"). Built versioned assets have a 1-year immutable origin header.
- Eligible for cache: GET/HEAD and starts_with(http.request.uri.path, "/media/"). Respect the 1-hour origin header; keep the full query string in the cache key (thumb, small, full media differ).
- Bypass cache: starts_with(http.request.uri.path, "/api/") or starts_with(http.request.uri.path, "/admin") or requests carrying portfolio_session. Do not cache HTML navigation, login, contact submissions, admin records or exports. Put the bypass rule after the eligibility rules so it takes priority.
- Leave browser TTL respecting origin headers. Do not turn on blanket "Cache Everything". Enable the available Brotli/HTTP compression setting and HTTP/2/3 if supported.
- Verify in DevTools or curl: /assets/ response Cache-Control immutable; /media/ response cacheable; /api/admin/performance and /api/health no-store; cache HIT on repeated public asset requests on the same CDN edge. Keep query strings for media variants.
- Health check: GET /api/health returns 200 and {"status":"ok"}. Configure the host's health check to this endpoint. Set up an external uptime alert if desired, using a service you control.
- After upload, check admin sign-in, public contact submission, media upload and logout with the real HTTPS domain before accepting production traffic.

Official documentation:
https://developers.cloudflare.com/cache/get-started/
https://developers.cloudflare.com/cache/concepts/default-cache-behavior/
https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/

No live CDN account, domain or origin was supplied in this task; no DNS or production configuration was changed.
