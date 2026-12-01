# Fly.io

Docker images run as Machines in regions you choose. Johannesburg is `jnb` (check the current list with `fly platform regions`).

## Set up
1. `fly launch --no-deploy` in the app folder; keep or replace the generated `fly.toml` (see `templates/fly.toml`).
2. Volume for uploads: `fly volumes create data --region jnb --size 1`, mounted by `[mounts] source = "data", destination = "/data"`. **A volume belongs to one Machine in one region**: run the CMS as one Machine (`fly scale count 1`) or move files to object storage (Tigris, S3).
3. Secrets: `fly secrets set PAYLOAD_SECRET=… DATABASE_URL=…` (each set restarts the app).
4. `fly deploy`. Health checks in `[[http_service.checks]]`.
5. Domain: `fly certs add www.example.co.za`, then the records it prints at the DNS host.

## Database choices
- **Fly Managed Postgres**: from about $38/month and only in some regions (not `jnb` as of late 2026). An app in `jnb` with the database in Frankfurt pays latency on every query.
- An outside Postgres (Neon, Supabase) in the nearest region, or a self-run Postgres Machine with a volume (you handle backups and failover).
- For a small SA site, putting app and database together in Europe can beat app-in-`jnb`, database-far-away. Measure before promising "faster".

## Traps
- `auto_stop_machines` saves money but the first visitor after idle waits for a cold start; set `min_machines_running = 1` for the website.
- `fly launch` may create two Machines for availability; with one volume only one can mount it.
