# Vercel (site and CMS as one Next.js app)

Serverless: no long-running process and **no disk**. Payload 3 runs here because it is a Next.js app, with a hosted database and object storage.

## Set up
1. Database: a Postgres from the Vercel Marketplace (Neon) or any hosted Postgres; use Payload's `@payloadcms/db-postgres` with the connection string (pooled URL for the app).
2. Uploads: `@payloadcms/storage-vercel-blob` with `BLOB_READ_WRITE_TOKEN`; set `clientUploads: true` so files over the request size limit go straight from the browser to Blob.
3. Migrations in the build: `"build": "payload migrate && next build"` (serverless functions should not migrate on every cold start).
4. Secrets in Project → Settings → Environment Variables, per environment (Production, Preview).
5. Preview deployments share the production database unless you give Preview its own; do that before an editor tests on a preview URL.

## Traps
- Hobby is for non-commercial use; client business sites belong on Pro.
- Long jobs (big imports, image batches) hit function time limits; run them locally against the production database or as a background job elsewhere.
- For a static site with no CMS, see the site-steward playbook `09-static-sites-and-deploys.md` instead.
