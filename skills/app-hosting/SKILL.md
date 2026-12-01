---
name: app-hosting
description: Hosts websites that need a running server, a database or uploaded files (a CMS such as Payload, Directus or WordPress, a Node app, form messages) on Railway, Render, Fly.io, Vercel, DigitalOcean App Platform or a Coolify VPS, and moves them between hosts. Use when choosing or comparing hosts, deploying or migrating a site with a CMS or database, setting up a CMS for an owner, or when uploads vanish, the CMS is down or the host's config stops being read.
---

# App hosting

A static site can live anywhere for free (see the site-steward playbook `09-static-sites-and-deploys.md`). This skill is for the harder case: a site with **moving parts** (web server, CMS, database, uploaded files, secrets) that must survive restarts, redeploys and a change of host. The work is keeping every part **portable**, so the host is a choice you can change in an afternoon, not a trap.

Files in this skill:
- `playbooks/cms.md`: choosing a CMS for a non-technical owner, the content model, and the pattern that keeps the site up when the CMS is down.
- `playbooks/<host>.md`: `railway.md`, `render.md`, `fly.md`, `vercel.md`, `digitalocean.md`, `coolify.md`. Each has the setup, the config file and the traps already paid for.
- `templates/`: `Dockerfile` (Node), `render.yaml`, `fly.toml`, `content-source.mjs` (CMS values over defaults with a cache) and its test, `node --test templates/`.
- `scripts/smoke.mjs`: `node scripts/smoke.mjs https://site.example [https://cms.example]` checks the deployed site and CMS answer, over HTTPS, quickly.

## 1. Inventory the moving parts
List each part and where it lives today:
- **Processes:** website server, CMS, workers or cron.
- **State:** database (engine, version, size), uploaded files (where on disk, how big), anything else written at run time.
- **Settings:** every environment variable, marked *secret* or *plain*, and which part reads it.
- **Edges:** domains and DNS host, where email (MX) lives, outside services (payments, maps, mail sending).

*Done when* nothing the site needs at run time is missing from the list. A part you forgot is the part that breaks after the move.

## 2. Choose the host
Match the owner, not the trend. Prices checked 1 Dec 2026 (US$); confirm on the host's pricing page before quoting.

| Host | Pick it when | Files on disk? | Rough monthly cost |
|---|---|---|---|
| **Railway** | Fastest setup for several services plus Postgres, deploy on git push | Yes (volume) | Hobby $5 incl. $5 usage; 30-day trial with $5 |
| **Render** | Closest like-for-like alternative to Railway; one `render.yaml` describes everything | Yes (disk, paid plans only) | Web service from $7; Postgres from about $6; disk $0.25/GB |
| **Fly.io** | Visitors in one region far from the US/EU (it has Johannesburg, `jnb`); Docker-based | Yes (volume, one machine per volume) | Small machine a few dollars; Managed Postgres from about $38 and not in `jnb` |
| **Vercel** | The site and CMS are one Next.js app (Payload 3 fits), the team already uses Vercel | **No**: files go to Vercel Blob or S3 | Hobby free but non-commercial; Pro $20 per seat |
| **DigitalOcean App Platform** | Predictable flat prices, owner wants one big-name provider | **No**: files go to Spaces (S3) | App from about $5; Postgres from about $15 |
| **Coolify on a VPS** (Hetzner, DigitalOcean, any Linux) | Cheapest for several client sites on one server, and someone will patch it | Yes (Docker volumes) | The VPS only, about $5–10 for 2 vCPU / 4 GB |

Rules of thumb:
- **Client business sites are commercial**: no free hobby tiers that forbid it, and no free databases that expire (Render's free Postgres is deleted after 30 days plus 14 days' grace).
- **The owner owns the account and the bill.** Set up the host under the owner's (or the agency's) account with their card; you get a team seat. Leaving should never need your password.
- **Region:** put the database and the app in the same region. An app in Johannesburg calling a database in Frankfurt is slower than both in Frankfurt.
- **Hosts without disks** (Vercel, DigitalOcean App Platform, Render free) need object storage for uploads from day one.

*Done when* the choice is written with one sentence of why, the monthly cost, and who pays.

## 3. Make the app portable
Do these once and every host becomes a config file:
- **Port from the environment:** listen on `process.env.PORT`.
- **A health check:** `GET /healthz` returns 200 quickly without touching the CMS; the host uses it to decide a deploy worked.
- **Secrets only in the host's variables** (and a git-ignored local file), never in the repo, never printed in logs or chat.
- **Migrations and seed on start:** the CMS applies committed migrations and adds missing starter records (admin, website login, default content) on boot, idempotently, so a fresh host comes up complete.
- **Files in one place:** uploads go to one directory from a variable (`MEDIA_DIR=/data/media`) on a mounted volume, or to object storage. Never to the app folder, which is wiped on redeploy.
- **The site works without the CMS:** CMS values are layered over a defaults file and cached; when the CMS is down the site shows the last good values (see `playbooks/cms.md` and `templates/content-source.mjs`).
- **Private networking** between site and CMS when the host offers it, so the CMS API is not the only path in.
- **Pinned runtimes:** the Node version the CMS needs (Payload 3 needs Node 22+) in `engines`, the Dockerfile or the host's setting.

*Done when* the app starts from a clean checkout with only environment variables set, and stopping the CMS leaves the site serving pages.

## 4. Deploy
Open the host's playbook and follow it. Order: database → CMS (migrations run, admin exists) → website pointed at the CMS → domains last. Deploying, buying a plan, adding a domain and changing DNS are outward-facing: do them only on the person's request, and write the exact DNS records for whoever controls the DNS.

*Done when* every service shows a healthy deploy on the host.

## 5. Verify
- `node scripts/smoke.mjs <site URL> <CMS URL>`: every check passes.
- Sign in to the CMS admin; edit one field; see it on the site within the cache time.
- Upload a photo, **redeploy the CMS, and check the photo is still there**. This is the test that catches a missing volume.
- Send a test form; find it in the CMS.
- Stop or break the CMS URL for a minute: the site still renders.

*Done when* all five pass, or each failure has a cause and an owner.

## 6. Hand over
Tell the owner in plain words: where it is hosted and what it costs each month; who owns the account and the card; how to sign in to the CMS and what each section changes (a table, see `playbooks/cms.md`); how long edits take to show; what happens if the CMS is down; where backups are and how often. Record hosts, service names, variable names (not values) and dates in the project's notes.

## Moving between hosts
Run steps 1–5 on the new host while the old one keeps serving. Copy the database (`pg_dump` → `pg_restore`) and the files (download the volume or bucket, upload to the new one) last, after a short content freeze. Switch DNS, keep the old host running for a week, then remove it with the owner's OK.
