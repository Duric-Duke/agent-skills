# Coolify on a VPS

A self-hosted dashboard (like Railway) on your own Linux server. Cheapest way to run several client sites, at the price of patching the server yourself.

## Set up
1. A VPS with at least 2 vCPU, 2 GB RAM, 30 GB disk (4 GB RAM if it builds Next.js apps). Ubuntu LTS. Hetzner offers Coolify as a one-click app.
2. Install with the official one-line script from coolify.io/docs (it installs Docker; remove a snap-installed Docker first). Open the dashboard, create the admin, then **turn on two-factor sign-in**.
3. Connect GitHub (the Coolify GitHub App), add each app as a resource; add Postgres as a database resource; persistent storage for uploads (`/data`).
4. Domains: point an A record at the server; Coolify gets HTTPS certificates automatically.
5. **Backups:** schedule database backups to S3-compatible storage in Coolify, and test a restore. A VPS without off-server backups is one disk failure from losing every client.

## Who looks after it
Operating system updates, Coolify updates, firewall (only 22, 80, 443 open; SSH by key), disk space and monitoring are yours. Put that in the care plan you sell, or choose a managed host instead.
