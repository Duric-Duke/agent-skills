# Railway

Projects hold services (one per process), databases and volumes. Deploys on push to the linked branch.

## Set up
1. New project → **Deploy from GitHub repo** for each service. For a monorepo set the service's **Root Directory** (`/cms`) and **Watch Paths** (`/cms/**`) so a website change does not rebuild the CMS.
2. Add **Postgres** from the project canvas. Reference it: `DATABASE_URL=${{Postgres.DATABASE_URL}}`. Several apps can share one database in separate schemas (Payload: `schemaName`).
3. **Volume** for uploads: attach to the CMS service, mount at `/data`, set `MEDIA_DIR=/data/media`. If the app runs as a non-root user and cannot write, set `RAILWAY_RUN_UID=0`.
4. **Private networking** from site to CMS: `CMS_URL=http://${{cms.RAILWAY_PRIVATE_DOMAIN}}:3000` (the CMS must listen on that port).
5. Health check path per service (`/healthz`, or `/admin/login` for Payload).
6. Domains: Settings → Networking → Custom Domain; add the CNAME and the `_railway-verify` TXT record it shows at the DNS host.

CLI: `npx -y @railway/cli@latest` (`login`, `link`, `up`, `logs`, `variables`). Keep secrets out of shell history.

## Config as code changed on 1 Dec 2026
`railway.json` / `railway.toml` are **no longer read** after 2026-12-01. The replacement is `.railway/railway.ts`.
- `railway config migrate` writes `.railway/railway.ts` from the old files (`--apply`, `--apply --delete-files`).
- Before applying, run `railway config plan` and compare with what actually runs (builder, start command, health check, root directory). Generated files have copied old builders that production no longer used.
- Don't leave a service half on the old file and half on the new one.
- After applying, redeploy and check each service's settings in the dashboard.

## Plans and traps
- Trial: 30 days or $5, whichever ends first, then the Free plan ($1/month credit). Hobby: $5/month including $5 usage. The trial allowed **one custom domain**; plan the second before launch day.
- A service whose root `railway.json` belongs to another service will start the wrong app: give each service its own config.
- Removing a service deletes its volume. Back up first: `pg_dump` through `railway connect`, and copy the volume's files out.
- The database has no public address unless you add one; keep it that way and use `railway connect` for maintenance.
