# Render deployment with persistent PostgreSQL

Use a Render Web Service with this repository's Dockerfile (root directory blank) or Node runtime with Build Command `npm ci --include=dev && npm run build` and Start Command `npm start`. Set:

- NODE_ENV=production
- DATABASE_URL: a PostgreSQL connection string from Neon or another provider, with TLS parameters provided by the database provider.
- INITIAL_ADMIN_PASSWORD: a new, unique 12–128 character password; used only on the first startup of an empty database. Never commit it.
- ADMIN_USERNAME (optional): defaults to the username in server/bootstrap.json.
- GITHUB_TOKEN (optional): a least-privilege GitHub token for GitHub activity; public repository read access only where possible.

Render supplies PORT and RENDER_EXTERNAL_URL. The database tables and initial content are created automatically. /api/health should return {"status":"ok","database":"postgresql"}.

The admin panel stores content, uploads (including images and PDFs), contact messages, sessions, and settings in PostgreSQL. Render free services sleep after inactivity, but PostgreSQL persists separately. Use a private database with sufficient storage capacity and regularly export CRM data/media. LeetCode requires the public profile username in the admin Activity settings, not a token.

Local SQLite remains supported without DATABASE_URL; supply INITIAL_ADMIN_PASSWORD on first startup. Existing SQLite data is not automatically copied into a new PostgreSQL database. Export the existing CRM content/media first, then import it through the admin panel if needed. Do not use the old SQLite backup command for PostgreSQL; use the provider's backup/export tools or pg_dump.

For disposable PostgreSQL integration testing (never point at production), use a fresh empty test database for each test file and set DATABASE_URL, INITIAL_ADMIN_PASSWORD and TEST_ADMIN_PASSWORD before running the existing integration test or media-package test. The media-package suite sets its own initial test password. Running the tests changes data and passwords.
