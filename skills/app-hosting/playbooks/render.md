# Render

Everything in one `render.yaml` (a Blueprint) at the repo root: services, databases, disks, variables. `templates/render.yaml` is a site + CMS + Postgres starting point.

## Set up
1. Commit `render.yaml`; Dashboard → **New → Blueprint** → pick the repo. Render shows what it will create; variables marked `sync: false` are asked for here.
2. Paid plan (Starter or higher) for anything that must stay awake or keep files: free web services sleep after 15 minutes idle, take about a minute to wake, and lose their filesystem on every restart.
3. **Disk** for uploads: `disk: { name: media, mountPath: /data, sizeGB: 1 }`, `MEDIA_DIR=/data/media`. A service with a disk runs one instance and has a short pause on deploy (no zero-downtime).
4. **Private networking:** `fromService` with `property: hostport` gives `host:port`; the app prepends `http://`.
5. Node version: `NODE_VERSION=22` variable or `engines.node` in `package.json`.
6. Custom domain: service → Settings → Custom Domains; CNAME to the `onrender.com` host (or the A record it gives for the bare domain). Certificates are automatic.

## Traps
- **Free Postgres expires** after 30 days (14 days' grace, then deleted, no backups). Never for a client.
- `rootDir` makes a monorepo service build only from its folder; set `buildFilter.paths` too so unrelated commits don't redeploy it.
- `generateValue: true` makes a random secret once; it is kept across deploys. Good for `PAYLOAD_SECRET`.
