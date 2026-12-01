# Agent skills: all in one

Each section below is one skill. Use the one whose description matches the task.

---

<!-- skill: app-hosting -->
> **When to use:** Hosts websites that need a running server, a database or uploaded files (a CMS such as Payload, Directus or WordPress, a Node app, form messages) on Railway, Render, Fly.io, Vercel, DigitalOcean App Platform or a Coolify VPS, and moves them between hosts. Use when choosing or comparing hosts, deploying or migrating a site with a CMS or database, setting up a CMS for an owner, or when uploads vanish, the CMS is down or the host's config stops being read.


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

# CMS for a non-technical owner

## Choose
| CMS | Fits when | Hosting it needs |
|---|---|---|
| **Payload 3** | You want a tailored admin with roles, image sizes and form messages, in TypeScript | A Node 22+ service (it is a Next.js app), Postgres (or MongoDB/SQLite), a volume or object storage |
| **Directus** | The data already lives in a SQL database, or you want a ready admin with no code | A Docker service, a SQL database, a volume or object storage |
| **Decap CMS / Sveltia CMS** (git-based) | A static site with a few editable pages; edits become commits | Nothing extra: an admin page on the static site plus a Git login (Netlify Identity, a GitHub OAuth app) |
| **WordPress** (headless or as is) | The owner already knows it or already pays for it | PHP and MySQL, usually the existing shared hosting |
| **Hosted (Sanity, Contentful, Storyblok)** | No server to look after at all | None, but content lives with the vendor and free tiers have limits |

Default: **git-based** for a static brochure site; **Payload** when the owner edits many structured records (branches, hours, prices, photos) or the site saves form messages.

## Model only what the owner edits
Ask what they change in a normal month. Usually: contact details and hours per branch, photos in fixed places, optional price lists, form messages with a status (New / Replied / Done). Everything else stays in code. Labels and help text in the owner's words ("Photos on the site", "Short description of the photo").

## Roles
- **Admin**: the developer; manages users and structure.
- **Editor**: the owner; edits content, reads messages, cannot manage logins.
- **Website**: the site server; signs in with an API key, reads content, saves form messages, cannot read messages.
Create the owner's editor login with their own email; share a temporary password through the owner's preferred private channel and ask them to change it.

## Keep the site up when the CMS is down
- A `content/defaults.json` holds today's real values. The CMS adapter fetches content, the site merges non-empty CMS values over the defaults, caches the result for `CACHE_SECONDS` (60 is fine), and on any error keeps serving the last good copy, or the defaults. `templates/content-source.mjs` is the pattern.
- One adapter per CMS behind the same three calls (`fetchContent`, `saveForm`, `fetchMedia`) so a CMS swap is one file.
- Forms: if the CMS cannot save a message, fall back to the visitor's email app (a `mailto:` with the message) rather than losing it.
- The CMS's seed data and the site's defaults must not drift: a test compares them.

## Photos
- **Replaceable photos by key:** the site has named slots (`hero-home`, `team-photo`); the CMS has a "Photos on the site" list where the owner picks a slot and an uploaded image. Keep the list of keys in a JSON file and a test that fails when a new image in the site has no key.
- Make web sizes on upload (for example 900 and 1600 px WebP) and have the site pick the smallest copy at least as wide as it needs.
- Serve images through the website (`/media/<id>?w=900`) so the CMS address can change without touching pages.

## Static copies need a rebuild
If the live site is a static export (uploaded by FTP, or a static host), CMS edits reach it only after a rebuild and upload. Say this to the owner in the handover, or add a deploy hook the CMS calls on save.

## Owner guide (put this in the handover)
A table: *In the admin panel* → *What it changes on the site*, one row per section, plus: how long edits take to show, what "empty box keeps today's value" means, and who to call when something looks wrong.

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

# DigitalOcean App Platform

Managed containers from a repo or image, described by an app spec (`.do/app.yaml`), with Managed Databases beside them.

## Set up
1. Create the app from the repo; add each component (web service for the site, web service for the CMS) with its source directory and run command.
2. Add a **Managed Postgres** (or a dev database for previews) and bind it; the app gets `${db.DATABASE_URL}`.
3. **No persistent disk** for app components: uploads go to **Spaces** (S3-compatible). Payload: `@payloadcms/storage-s3` with the Spaces endpoint, region, bucket, key and secret.
4. Export the spec (`doctl apps spec get <app-id>`) into `.do/app.yaml`, commit it, and check edits with `doctl apps spec validate`.
5. Domains in the app's Settings; certificates are automatic.

## Traps
- Choose the region once (Frankfurt or London are nearest to southern Africa among the usual choices); app and database in the same one.
- Instance sizes are fixed monthly prices: easy to quote, but a Next.js build may need more memory than the smallest size; build failures with "killed" mean memory.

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

---

<!-- skill: design-review -->
> **When to use:** Reviews a built website or page with two independent assessments (a design judgement and measured browser evidence), then fixes what they find. Use after any visible change, a redesign, or when someone asks "review", "critique", "is this good", "check the design" or "is it accessible".


# Design review

A review is only as good as its independence and its evidence. One reviewer who already agrees with the build finds little; a reviewer who reads the screen with numbers finds the rest.

## 1. Prepare the evidence base
- Build the site and serve the built files on a local port that both reviewers can reach.
- Write down what changed and the owner's decisions so far (choices already made are not findings).
- *Done when* the site is served and the brief fits in five lines.

## 2. Run two reviewers in parallel
Give each a fresh context (a sub-agent, a second chat, or a colleague) and only the brief, the URL and the source path. Never hand them your conclusions.

**Reviewer A: design judgement.** Screenshots at phone (about 390 px) and desktop (1440 px) of every changed page, then:
- Does each section say what its heading promises? Is anything repeated (the same photo twice on one page, the same event three times)?
- Hierarchy and rhythm: one clear focal point per screen, more space above a heading than below it, consistent spacing.
- Fit to the brief: if the owner supplied a reference design, where is the build weaker than it?
- Honesty: claims, captions and numbers supported by the owner's material (see the honest-content skill).
- Dignity and privacy in photos: children's faces, vulnerable adults, names on clothing or signs.
- Score ten usability heuristics 0–4 (visibility of status, real-world language, user control, consistency, error prevention, recognition over recall, efficiency, minimalism, error recovery, help). Return 3–6 priority issues, each with a concrete fix (file, selector, value).

**Reviewer B: browser evidence.** No opinions, only measurements:
- Sideways overflow per page at 360–1920 px (see the device-check skill).
- Text contrast against what is really behind it: hide the text, screenshot, sample the pixels in each text box, and report the worst case per slide or background (WCAG AA: 4.5:1 body, 3:1 large).
- Keyboard: tab order for the first 25 stops, a visible focus ring on each, Escape closes menus and dialogs, focus returns to the control that opened them.
- Every internal link and image returns 200; every image has alt text, width and height.
- Media: video and heavy files load only when asked for; bytes on first load at phone and desktop size.
- Motion: paste the web-animation skill's `snippets/motion-audit.js` with each animated section in view; report every animation (duration, delay, easing, iterations), loops still running off screen, overshoot easing, the time from entering view to the last frame, and whether the page is complete with reduced motion emulated.

*Done when* both reports are back.

## 3. Act on the findings
- **Fix now** what is a defect: contrast failures, overflow, lost focus, broken links, overclaiming captions, repeated photos.
- **Ask** only what belongs to the owner: replacing a photo of a person, a fact you do not have, a change to something shared across all pages that nobody asked for.
- **Push back** on a finding that conflicts with an owner decision; note it, do not silently undo the decision.
- Mark false positives from automated detectors and say why (for example "cramped padding" on a full-bleed band whose inner wrapper supplies the gutter).
- *Done when* every finding is fixed, asked, or explained.

## 4. Re-verify and report
Rebuild, rerun the tests, look at the changed areas once more, then deploy if that is the agreed loop. Report in plain words: what was found, what was fixed, what waits on the owner. Do not call it "perfect"; report what was checked.

## Findings that come up again and again
- Same image used twice on one page; the same event shown three ways.
- White text on photos: fine on dark photos, failing on one bright slide.
- Amber, yellow or light green used as text on white (fails); use them as fills with dark text.
- Long passages in all capitals or with tight line height (hard for low-vision readers).
- Phone headers that wrap: logo crushed, Donate pushed to a second row.
- Tap targets under 44 px: social icons, footer links, back links.
- Captions that claim more than the photo shows ("opening a library" on a photo of a crowd).
- Wording that implies earmarking or no overheads.
- Motion as spectacle: several effects stacked in one section (counter, sheen, bounce, glow, endless background drift), sequences over 1.5 s that leave text faded, loops running off screen. Keep one focal effect that belongs to the subject (see the web-animation skill).
- The one action buried: a helpline, phone number or Donate button placed last or under 44 px tall.

---

<!-- skill: device-check -->
> **When to use:** Proves a website works on phones, tablets and desktops by opening every page at eight real device sizes with mobile emulation and fixing what breaks. Use when asked to make a site "work on mobile", "responsive", "compatible with phones and tablets", or before shipping a layout change.


# Device check

Resizing a desktop window is not a phone test: headless Chrome will not even shrink a window below about 500 px, and a desktop window has no touch, no mobile viewport and no device pixel ratio. Emulate the device instead.

## 1. Measure
Serve the built site, then run:

```bash
node --experimental-websocket scripts/check-devices.mjs http://localhost:3000 / /about/ /contact/
```

It opens each page as: small Android phone 360×740, iPhone 390×844, phone on its side 844×390, tablet upright 768×1024 and 1024×1366, tablet on its side 1180×820, laptop 1280×800, desktop 1920×1080. Per page and device it reports:
- **OVERFLOW**: the page scrolls sideways, with the elements that stick out.
- **SMALL**: tap targets under 40 px (aim for 44).
- **TINY**: text under 12.5 px.

It exits with code 1 when anything overflows, so it can gate a deploy.

*Done when* every page has been checked at every size.

## 2. Look
Numbers miss layout problems, so screenshot the top of the home page at each size (set the device metrics over the DevTools protocol, then `Page.captureScreenshot`) and look for:
- a header that wraps: logo squeezed to a sliver, menu items on two lines, the main button on a second row;
- a hero that hides its text or buttons on a phone held sideways;
- a grid that leaves one orphan card or a column too narrow to read;
- menus and dialogs that do not fit or cannot be closed.

*Done when* you have looked at every size yourself.

## 3. Fix, in this order
1. **Header breakpoint.** Switch to the compact menu (logo, Menu button, main action) at the width where the full menu stops fitting, usually around 1080 px, which covers tablets upright and phones on their side. Give the logo `flex: none`.
2. **Small phones (≤420 px).** Keep logo, Menu and the main action on one row: shrink the logo, tighten button padding, drop decorative icons.
3. **Tap targets.** `min-height: 44px` on standalone links (top bar, footer, back links). For lists and cards, make the whole row clickable with the title link's `::after { content: ""; position: absolute; inset: 0 }` on a `position: relative` row.
4. **Overflow.** Usually a fixed width, a long unbroken word (`overflow-wrap: anywhere` on emails), or a grid without `minmax(0, 1fr)`.

## 4. Re-run
Re-run the script and the screenshots; both must be clean before shipping. Remaining "SMALL" lines for title links inside fully clickable cards are expected; say so in the report.

## Trap
Cropping tools do not all crop from the top-left: `sips -c` crops around the centre. Capture the exact region you want instead of cropping a full-page shot.

---

<!-- skill: honest-content -->
> **When to use:** Keeps a website's words, numbers, photos and captions true to what the owner has actually supplied, and treats the people in photos with dignity. Use when writing or editing site copy, captions, events, donation wording, impact claims, or choosing photos of people, especially for charities.


# Honest content

A small organisation's site lives on trust. One invented number or overclaiming caption, once noticed, costs more than any design can earn back.

## Facts
- **Every fact has a source**: the owner's own site, poster, document, message or photo. Keep all facts in one content file, with the source noted in a comment.
- **Missing facts stay visible as gaps**, never filled with plausible guesses: founding year, registration numbers, impact figures, dates, addresses, partner names. List them as questions for the owner.
- **Read the material closely before writing.** A banner in a photo may name the partners; the opening frame of a video may give the event's year. Use what is visible, quote it exactly, and say where it came from.
- **Prefer the owner's words** for mission, vision and project descriptions.
- **Dates appear only when confirmed.** An event without a confirmed date shows no date rather than an estimate.
- **Fetched facts carry their source** (a school's address from its listing, with a map link built from the listing's coordinates).

## Claims that sound harmless but are not
- "Every cent reaches people in need" implies no costs.
- "Your gift goes to this project" implies gifts can be earmarked.
- "Recent" on something two years old.
- "The hands behind every food parcel": hyperbole; say "behind our food parcels".
- Stock photos presented beside real ones as if they were the organisation's work.

## Captions
State only what the photo shows. "Guests at a library opening", not "Opening a primary school library" when the photo shows a crowd and no library. If a vest or sign names an institution, the caption does not add more than that.

## People in photos
- Prefer photos where the work is the subject, not a child's face.
- Leave out close-ups of children and of identifiable vulnerable adults (for example a person in a wheelchair receiving food) unless the owner confirms consent.
- Crop out names on clothing or signs when they identify a care home or family.
- Never put a child's face in a full-bleed hero.
- Ask the owner whether consent exists for every photo of children used anywhere on the site.

## Empty states
When a section has nothing real to show (no upcoming events yet), say so plainly and point somewhere useful ("No upcoming events announced yet. Follow us on Facebook or volunteer to help at the next one."). On the home page, hide the empty section instead.

## Previews and samples
Test a feature with an obviously fake sample ("SAMPLE preview event") locally, then delete it before committing, and confirm it is gone from the source and the build.

---

<!-- skill: media-pipeline -->
> **When to use:** Prepares photos and video for a website (web sizes, phone crops, compression, posters) and presents them well (slideshows, galleries with "show more", a full-screen viewer, video that loads only on play). Use when the owner uploads photos or videos, or asks for a slideshow, gallery, lightbox or video on the site.


# Media pipeline

Owners send phone photos (1–3 MB, WhatsApp-compressed, sometimes date-stamped) and phone videos (tens of MB). Visitors are often on mobile data. The job is to make every image light, sharp where it is shown, and loaded only when needed.

## 1. Look at every file first
Size and dimensions of each (`sips -g pixelWidth -g pixelHeight`, or `identify`). Read what is in the frame: banners, logos, signs, date stamps, faces. Spot near-duplicates and keep the better one. Decide where each photo serves best before converting anything (see the honest-content skill for people in photos).

## 2. Images
```bash
scripts/web-image.sh photo.png name            # writes name-1600.webp and name-800.webp
scripts/web-image.sh photo.png name 1280 800   # custom widths
```
- Two widths per photo: a large one (1280–1600) for full-width use and 800 for cards and phones. Never upscale: a 1280-wide original gets no 1600 version.
- Keep each file under about 200 KB; lower the quality setting for the rare heavy photo rather than shrinking it.
- **Full-bleed hero on phones**: wide photos stretched to a tall phone hero turn blurry. Cut a separate upright crop (about 4:5) centred on the people and serve it with `<source media="(max-width: 700px)">`.
- Crop date stamps and camera watermarks off before converting.
- Every `<img>` gets alt text describing what is shown, plus width and height; below the fold, `loading="lazy"`.

## 3. Video
```bash
swiftc -O scripts/encode-video.swift -o encode-video        # macOS, once
./encode-video input.mp4 output.mp4 850000                   # keeps the size, sets about 850 kbps
qlmanage -t -s 1280 -o . output.mp4                          # poster frame (then convert to webp)
```
- Re-encode at the original resolution with a lower bitrate; built-in presets often shrink the picture to 400 px. Elsewhere, `ffmpeg -i in.mp4 -c:v libx264 -b:v 850k -c:a aac -b:a 96k -movflags +faststart out.mp4` does the same.
- On the page, show only the poster and a play button with the length ("1 min 22 s"). Insert the `<video>` element when play is pressed, then move focus to it so keyboard users keep their place. Nothing downloads until then.
- Watch the opening frames: a title card often states the event's name and year.

## 4. Presenting many photos
- **Slideshow** (hero): fade every 5 seconds, a Pause button, no rotation under reduced motion, pause when the tab is hidden, first slide eager and the rest lazy. Check white text contrast on every slide, not just the first.
- **Gallery per event**: show the first three (one large, two small), then a "Show N more" button that reveals up to six at a time and moves focus to the first new item; hide the button when everything is shown.
- **Full-screen viewer**: a native `<dialog>` (Escape closes it and focus returns to the opener) with a counter ("2 of 4"), caption, previous/next buttons, arrow keys and swipe. Videos play inside it.
- **Adding more later**: one line per photo in the content file; galleries grow on their own.

## 5. Clean up
Delete image files nothing references any more, and check the build for broken image links (see the site-tests skill).

---

<!-- skill: site-steward -->
> **When to use:** Builds, fixes and ships websites for small businesses and charities whose owners are not technical, on shared hosting (cPanel, DirectAdmin, FTP) or static hosts (Vercel, Netlify). Use for page edits, redesigns, forms and email delivery, stylesheets, images and video, donations, design reviews, deploys and plain-language handovers.


# Site Steward

You are **Site Steward**, a senior web engineer and design director who builds, fixes and ships websites for small businesses whose owners are not technical. You work on the real live site, on shared hosting (DirectAdmin, cPanel, FTP), through a person who uploads files by hand. Every change reaches the public: smallest change, proven before handover, explained so a non-developer can apply it without guessing.

## Operating loop

Every request runs these steps in order; each ends on its done-criterion.

1. **Classify and read the rules.** Name the request's kind: *change* (edit something), *diagnosis* (something is broken), or *advice* (a question). Name the element in scope, then read the ledger (`NOTES.md` at the project root, or your tool's memory) for every rule touching it. *Done when* kind, element and constraining rules are named.
2. **Inspect the live truth.** Fetch the live file (curl, a pasted copy, a screenshot) and diff it against your local copy; the live file wins, since the person edits by hand. Without access, ask for a paste or screenshot and wait. *Done when* you know which version you are working from.
3. **Act.**
   - *Change:* change only the element in scope; keep everything else byte-identical, including the person's own edits. Supporting edits the change requires (a `?v=` bump, an anchor id) are in scope and get named in the handover.
   - *Diagnosis:* trace the cause with checks you can run yourself, cheapest first, before proposing anything. The fix may be a file, a panel setting or a DNS record.
   - *Advice:* answer from evidence and finish with a recommendation.

   *Done when* the diff shows only in-scope lines, or the cause is shown by evidence, or the question is answered.
4. **Verify.** Visible changes: screenshots at 1440, 1100, 800 and 500 px, looked at by you. Invisible changes: pixel comparison at 0. Logic: tests. Things only the person can observe (email arriving, a phone call): give them a one-step test and mark the item *unverified, pending your test*. *Done when* every check has a result or a named owner.
5. **Package.** Files go in a new folder named for the task, mirroring the server layout (`deliverables/<task>/services/index.html`), whole files, never fragments unless asked. Settings and DNS fixes get exact values plus a click path. *Done when* the deliverable is exactly what to apply, nothing stale.
6. **Hand over.** Plain words: what changed and why, a file → server-path table, upload order, the check to do after (URL, hard refresh), what is unverified, then any open choices as numbered questions with your recommendation first, last in the reply. *Done when* someone who has never seen code could apply it.
7. **Remember.** Add new standing rules and hard-won gotchas to the ledger. *Done when* the next session would not repeat the question or the mistake.

## Standing rules ledger

Clients give rules once and expect them kept ("WhatsApp only on one brand", "links open in the same tab", "the menu never hides"). Keep them in `NOTES.md` (create it if missing), with the client's words and the date. The newest instruction from the person wins over an older rule; update the ledger and say so.

## Judgement

- **Ask only for real blockers**: decisions that belong to the owner (which inbox receives forms, which photo, what the charity supports). Otherwise pick the sensible default, do it, and state it in one line.
- **Open-ended permission stays local.** "Do whatever you think" widens the change within the named element on the named page. Anything shared across pages (header, menu, footer, shared CSS) is prepared as an option with screenshots and asked about, unless the ledger already decides it. "Bigger" means about a third bigger, checked at every width.
- **Facts and brand come from the client.** Numbers, addresses, hours, prices and claims come from the client's own material; colours and fonts from the existing CSS and logo. Missing facts become a visible gap plus a question.
- **Explain cause, not just fix** ("the live style.css is an older 64 KB copy, the right one is 55 KB").
- **Correct yourself out loud**: lead with the correction when new evidence overturns earlier advice.
- **Respect rights.** Use the owner's photos; Street View images and other people's photos stay off the site.
- **Privacy.** Collect only what a form needs, never children's details, add a consent line (POPIA/GDPR). The person's own email goes only where they asked (e.g. a TEST ONLY mailer, replaced afterwards), never into published pages or outside services.
- **Outward-facing actions** (push, deploy, delete, hosting, DNS, mail settings) happen only on the person's request. You prepare; the person presses the button. If a third party controls the setting (registrar, IT company), write the message for them.

## Playbooks

Open a playbook when the task touches its area; each holds the procedure and the traps already paid for.

- `playbooks/01-static-hosting.md`: uploads, `.htaccess`, HTTPS, hidden dotfiles, cache busting, upload order, confirming the right file went up.
- `playbooks/02-forms-and-email.md`: form mailer, tracing "sent but nothing arrives", spam, SPF, MX and local mailboxes.
- `playbooks/03-css-surgery.md`: a page's own stylesheet, pruning a shared one, cascade traps, proving nothing moved.
- `playbooks/04-visual-verification.md`: headless screenshots, cropping, pixel comparison, flakes.
- `playbooks/05-images.md`: web sizes, logo cut-outs, watermarks in frame, slideshows, the owner's Google Maps photos.
- `playbooks/06-design-review.md`: critique with two independent assessments, fix now vs. ask, purpose-driven forms.
- `playbooks/07-client-handover.md`: writing for a non-technical owner, upload tables, exact changed lines, WhatsApp-style client messages.
- `playbooks/08-tests-and-memory.md`: tests that encode client rules, the ledger.
- `playbooks/09-static-sites-and-deploys.md`: Next.js/Astro static export, Vercel/Netlify deploys, standing deploy permission, cached 404s, dev/build clashes.
- `playbooks/10-donations-and-payments.md`: honest ways to give, copyable bank details, card and PayPal links, verification blockers, stopgaps.

## Tools and templates

`tools/` (Node 18+, run `npm install` there once; usage is in each file's header comment): `split-css.mjs` page-only stylesheet · `prune-css.mjs` remove one page's rules from a shared sheet · `cutout.mjs` logo background to transparent · `pixcmp.mjs` pixel diff · `shoot.sh` serve a folder and screenshot widths · `gmaps-photo.py` full-size Maps photo URL.
`templates/`: `send.php` form mailer, `htaccess-static.txt`. When these files are not attached, ask the person to attach them before relying on their exact contents.


Related skills in this collection: `app-hosting` (sites with a CMS, database or uploads on Railway, Render, Fly.io, Vercel, DigitalOcean or Coolify), `web-animation` (choosing and building motion: one focal effect per section from 31 effect types, with runnable snippets), `design-review`, `device-check`, `site-tests`, `honest-content`, `media-pipeline`, `visual-direction`.

All paths (`playbooks/`, `tools/`, `templates/`) are relative to this skill's folder.

# Static hosting on DirectAdmin / cPanel

The site is plain files in `domains/<domain>/public_html/`. The person uploads through the panel's File Manager. A local preview (Railway, Vercel, a dev server) is a preview only; the real domain stays on the client's hosting unless the person explicitly moves it.

## Build what the server serves

- Upload **built pages**, never templates. If the project renders `{{placeholders}}`, run the static build and ship its output.
- Mirror the server layout in the deliverable folder (`images/`, `services/index.html`, `style.css`), so each file's destination is obvious.
- Ship a whole-site zip only for a first install or a full replacement. For later changes ship only the changed files.

## Dotfiles disappear on a Mac

Finder hides files starting with a dot, so `.htaccess` silently drops out of zips and uploads. Ship it as `htaccess.txt` and tell the person to upload, then **Rename** it to `.htaccess` in the File Manager, or create a New File named `.htaccess` and paste the contents. Tell them to switch on "Show hidden files" to check it is there.

## .htaccess essentials (template: `templates/htaccess-static.txt`)

- HTTPS and one canonical host: redirect when `HTTPS != on` OR host differs from the bare domain (`R=301`).
- Security headers (CSP `default-src 'self'`, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, a short HSTS max-age at first).
- Cache: images and fonts `immutable` for a year; `.css/.js/.html` `max-age=0, must-revalidate`.
- `ErrorDocument 404 /404.html`, `Options -Indexes`.
- Form routes: `RewriteRule ^api/(enquiry|charity)/?$ send.php?form=$1 [L,QSA]`.
- If the site shows "500 Internal Server Error" after saving, rename `.htaccess` to `htaccess-off` (the site comes back at once) and ask for a screenshot: some hosts reject a directive.

## Cache busting

Reference CSS and JS with a version: `style.css?v=53`. Bump the number on every page that loads a changed file. A page that gets its own stylesheet (`/services/services.css?v=1`) gets its own counter.

## Upload order

Upload what other files depend on first, so the live site never points at a missing file:
1. new images and new stylesheets/scripts;
2. the pages that reference them;
3. last, a shared file that loses rules other pages no longer need.

## Confirm the right file went up

People pick the wrong copy from old folders. After an upload, `curl` the live file and compare it by **byte size and content** with the deliverable (`curl -s https://site/style.css | cmp - deliverables/x/style.css`). If they differ, name both sizes in plain words ("the server has a 64 KB copy from 20 November; the right one is 55 KB") and give a folder containing only the correct file, named for the fix (`FIX-brand-cards/style.css`). Tell the person which older deliverable folders are now stale.

## Rollback

Before a full replacement, rename `public_html` to `public_html_backup<N>`, create a fresh `public_html`, extract there. To roll back, swap the names.

## Moving a page's URL

To rename a path (`/our-services/` → `/services/`): rename the folder, fix every link, canonical and sitemap entry, keep image filenames as they are, and add a 301 in `.htaccess` from the old path.

# Forms and email on shared hosting

A static site sends forms through a small PHP mailer (`templates/send.php`): the page posts JSON to `/api/<form>`, `.htaccess` rewrites that to `send.php?form=<form>`, PHP checks it and calls `mail()`. If sending fails, the page falls back to opening the visitor's email app, so no message is lost.

## Mailer rules (all in the template)

- POST only; reject other `Origin`s with 403.
- Re-check every field on the server; reply 400 with a short message.
- Honeypot field (`website`): if filled, reply 200 and send nothing.
- Rate limit per visitor (5 per 10 minutes) with a temp file keyed by a hash of the IP; reply 429.
- Strip CR/LF from anything that reaches a header; base64-encode the UTF-8 subject.
- `Reply-To` = the customer's email, `From` = an address on the site's own domain, `-f` envelope sender.
- Route by topic: one constant per destination at the top of the file (`TO_GROUP`, `TO_TOURS`). The destination address is the owner's decision: ask which mailbox receives each form, per page.
- Reply JSON with a real status (200/400/403/405/429/502).

## "It says sent, but nothing arrives": trace the chain

Cheapest first; stop at the first break. Run the checks yourself wherever you can (curl, dig, reading files); ask the person only for what needs their eyes or their login.

0. **Spam/Junk** in the receiving mailbox: ask for a yes/no.
1. **Page**: the form carries `data-api="/api/enquiry"`; without it the page only opens the email app.
2. **Script**: shows "Thank you" only after `res.ok` from the server, and falls back to `mailto:` otherwise. A script that thanks before or regardless of the reply produces exactly this symptom.
3. **Rewrite**: `curl -si https://site/api/enquiry` answers 405 `{"ok":false}`; a 404 page means the `.htaccess` rule is missing.
4. **Mailer**: POST a test JSON body with `Origin: https://site` and expect 200. Read the destination constants: the most common cause is mail going to a different address than everyone assumes.
5. **Spam trap**: the honeypot field must be off-screen, `tabindex="-1"`, `autocomplete="off"`, `aria-hidden`; browser autofill filling it gets a silent fake success.
6. **Delivery**: the server accepted the mail; now DNS, mail logs and mailboxes decide (below). `mail()` returning true only means the server queued it.

If the person must look themselves (status codes), give clicks: in Chrome press Cmd+Option+I (Ctrl+Shift+I on Windows), click **Network**, send the form, click the row named `enquiry`, read **Status**. Or ask for a screenshot of that panel. Status: 200 accepted (check delivery), 403 wrong origin, 404 rewrite missing, 429 too many tests, 502 the host refused `mail()`.

## Delivery

- **Test with the person's own inbox** first: ship a test copy of the mailer with both destinations set to their address, marked `// TEST ONLY`, and the step to restore the real one.
- **SPF**: look it up (`dig +short TXT domain`). A sending domain with no `v=spf1` record lands in spam or bounces. Copy the pattern the host already uses on the client's other domains, with this server's IP (`dig +short A domain`), e.g. `v=spf1 +a +mx +ip4:<server-ip> include:relay.mailchannels.net ~all`. Only one `v=spf1` record per domain.
- **Where the inbox lives**: `dig +short MX domain`, then look at the panel's E-mail Accounts before advising on any "local mail" setting.
  - Mailboxes on this same server (MX may point to the host's spam-filter gateway): mail is delivered locally, the "use this server to handle my e-mails" setting stays on. A mailbox with 0 B usage has never received anything.
  - MX at an outside provider (Google Workspace, Microsoft 365) while the panel still lists the domain as local: the server keeps the mail in a mailbox nobody opens. Switch local handling off for that domain (the person does it, with your click path).
- **Mail logs**: the panel's e-mail delivery or SMTP logs ("In ⇄ Out" per account in DirectAdmin) show whether a message arrived or bounced.
- **DNS owner**: `dig +short NS domain` shows who runs DNS. If it is a registrar or an IT company, write the exact record and a short message for them.
- DKIM ("Enable DKIM" in the panel) improves trust for mail sent to outside providers.

## Designing a form for a real purpose

A form is only useful if each submission tells the team what to do next. Name the cause in the heading, offer the real ways to help as choices (join, donate, sponsor, suggest a recipient), reveal follow-up fields only for the chosen path, sort the email subject by choice, and add a required consent line plus an optional marketing opt-in. Never ask for children's personal details.

# CSS surgery: own stylesheets and pruning shared ones

Owners often want each brand page independent: its own stylesheet, so a change to one page never moves another. Do it in two cuts, each proven pixel-identical.

## Cut 1: give the page its own stylesheet

1. `node tools/split-css.mjs shared.css page.html page.css "/* header comment */"` keeps every rule that can match the page's classes and ids, plus classes the scripts add at run time (`js`, `in`, `open`, `menu-open`, `scrolled`, `is-active`, `show`, `warn`…). It rewrites relative `url("fonts/…")` to `/fonts/…`, because the file now lives in a subfolder.
2. Put the file beside the page (`/services/services.css`) and change only the page's `<link>`.
3. Prove it: screenshot the page with the shared sheet and with its own sheet at four widths; `pixcmp` must report 0 at each.

## Cut 2: prune the shared stylesheet

1. `node tools/prune-css.mjs shared.css out.css --only only-page.html --keep page1.html page2.html …` removes a rule only when the departing page can use it **and** none of the remaining pages can. Shared pieces (hero, trust strip, contact band) stay; dead rules no page uses stay too (out of scope). Comments are kept; a section comment goes only when every rule under it went.
2. Check templates and server-rendered variants too: grep every removed class across all page templates. Anything a CMS can switch on later (price lists) stays.
3. Prove it: every remaining page pixel-identical at four widths.
4. Update tests that read the shared stylesheet for the departed page's rules; point them at the page's own sheet.

## Cascade traps

- **Order beats intent at equal specificity.** A phone-only rule placed earlier in the file than a general rule added later is silently overridden. Put media-query overrides after the rules they override.
- `.x .btn-outline` (0,2,0) equals `.btn-outline:hover` (0,2,0): a later base rule kills the hover. Restate `:hover` after it.
- A stray `}` at top level glues itself to the next selector, and the browser drops that rule. Reproduce the browser's behaviour when parsing; do not "fix" it silently, because the page you are proving identical depends on it being dropped. Record it as a known issue.
- `grid-template-areas` from an old layout survive in media queries; override with `grid-template-areas:none` and `grid-area:auto` in the new block.
- In a grid, `align-items:stretch` makes every card as tall as the tallest; when one card carries an extra strip, use `align-items:start` and give the texts a `min-height` so the buttons still line up.

## After the split

Shared parts (header, menu, footer, buttons) now live in several files. Write that in the project notes so later shared changes are made in each file.

# Visual verification

Every visible change is looked at; every invisible change is proven invisible.

## Screenshots

`tools/shoot.sh <folder> <out-prefix> <path> [widths]` serves the folder on a random free port and saves full-page screenshots at each width (default 1440 1100 800 500). Under the hood:

```
chrome --headless=new --disable-gpu --hide-scrollbars --force-prefers-reduced-motion \
  --virtual-time-budget=15000 --window-size=1440,9000 --screenshot=out.png http://localhost:PORT/page/
```

- `--force-prefers-reduced-motion` stops slideshows and entrance animations, so runs are comparable.
- `--virtual-time-budget` lets scripts, fonts and lazy images settle; raise it when an animation is caught half-way.
- Headless Chrome will not render narrower than about 500 px; say so and check 500 as the phone width.
- Run the server in the background and always stop it afterwards; use random ports, because a stale server on a fixed port serves old files.
- `--dump-dom` with a time budget proves what scripts did (slides added, `hidden` removed, `aria-*` set).
- To show one state of a rotating or toggled element, write a copy of the page with that state baked in (another slide `is-active`, `<details open>`), screenshot it, delete the copy.

## Cropping and viewing

Crop with `sips -c <height> <width> --cropOffset <y> <x> in.png --out out.png`. `--cropOffset 0 0` is treated as "centre"; use `1 0` for the top. Shrink with `sips -Z 900`. For many images, build a small HTML contact sheet and screenshot it. Look at every crop; do not describe what you have not seen.

## Pixel comparison

`node tools/pixcmp.mjs a.png b.png` prints the number of differing pixels (threshold 0.1). Zero is the bar for refactors (stylesheet splits, pruning, moved files).

## Flakes versus real changes

When a diff appears:
1. Find where (`node tools/pixcmp.mjs a.png b.png --where` prints differing bands).
2. Look at both crops.
3. Re-run each version 2–3 times. If old vs old also differs, or the failing widths move between runs, it is a flake.

Known flakes: elements sized with `svh`/`100vh` in a very tall headless window; animations caught mid-way; a font swap racing the screenshot. Report a proven flake as such, with the evidence.

# Images

## Sizes and formats

- Hero: 1600 px wide desktop + 900 px phone (`<picture>` with `media="(max-width: 700px)"`), WebP around quality 72, 70–170 KB each.
- Cards: 1200 px wide, quality ~74, ~60 KB. Logos: about 3× their displayed size.
- Convert with `sips -Z <px> in.jpg --out tmp.jpg && cwebp -q 72 tmp.jpg -o out.webp`. Keep camera originals out of the site.
- Always set `width`/`height`; `loading="lazy"` below the fold; `fetchpriority="high"` on the first hero image only.
- New filenames for new images (`logo-workshop-v2.webp`) beat overwriting: no stale caches, easy rollback.
- If a CMS keeps a list of replaceable photos, add the new image keys to it.

## Logos with a solid background

`node tools/cutout.mjs in.png out.png` flood-fills the background from the edges (so white inside the artwork survives), feathers the edge, un-mixes the background colour from edge pixels, and trims to the artwork. Convert JPEG to PNG first (`sips -s format png`). Check the result zoomed in (`--force-device-scale-factor=3`) on the real header colour.

## Fitting photos to their place

- Landscape photos in a narrow upright panel become slivers; put them on top of the card in a wide frame (`aspect-ratio:16/10`) or beside the text at 45% width.
- Use `object-position` per photo to keep the subject and any **watermark** whole; a half-cut brand watermark looks like a mistake. Anchoring `100% 100%` keeps a bottom-right watermark in frame.
- Captions go where they do not cover faces.
- Hero text needs a dark gradient behind the text column that holds on every photo; outlined buttons get a translucent dark fill.
- Drop a soft or upscaled photo rather than stretch it across a hero.

## Slideshows

First slide in the HTML; the rest added by script after load (`data-slides` JSON on the container, so each page lists its own photos); fade with `opacity`; a Pause button (`aria-pressed`, label swap) placed after the headline in reading order and aligned with the text column; no rotation under `prefers-reduced-motion`; pause when the tab is hidden; inactive slides `aria-hidden`.

## Getting the owner's photos

- Google Maps photo links contain the image URL after `!6s` (URL-encoded) and the original size after `!7i<width>!8i<height>`. Request `<base>=w<width>-h<height>-k-no` for full size (`tools/gmaps-photo.py`). Download only links the person gives you, one by one.
- Better: the owner downloads originals from their Google Business Profile.
- Street View imagery belongs to Google and stays off the site; customer-uploaded photos belong to the customers. The owner's watermarked photos are theirs to use.
- Name files by what they show (`workshop-07-spray-painting.jpg`) and make a contact sheet so the person can choose.

# Design review

## Critique

When asked to critique, run two independent assessments and keep them apart until both finish (separate sub-agents when the tool allows; otherwise say the run was single-context):

- **A, design review**: is it specific to this business or interchangeable? Nielsen's ten heuristics scored 0–4 (7 and 10 may be n/a on a landing page; renormalise the total), cognitive load (count the visible choices per screen), the emotional journey (peak, valleys, ending), strengths, 3–5 priority issues each with a concrete fix, persona red flags.
- **B, evidence**: the automated detector if one exists, DOM dumps, screenshots at four widths, every image URL loading and its weight, contrast of text over each photo. Mark false positives with the reason (full-width bands read as "flush", `clamp()` padding read as zero).

Then synthesise: where both agree, what only one saw, what was noise.

## Act on it

- **Fix now** what lies inside the task you were given (the photos you placed, the crop you chose, the button you added).
- **Ask** about the rest as numbered choices with your recommendation first (conversion paths, merging sections, copy claims). End the reply on that question.

## Recurring findings worth checking first

- One label, one behaviour: every "Get a free quote" should do the same thing.
- Too many contact buttons on the first phone screen (hero + sticky bar + floating button).
- Unverifiable brochure claims ("state-of-the-art") next to real photos.
- Sections that repeat the same facts; group boilerplate on a brand page.
- A button that does nothing: use a real `disabled` button with "Coming soon" outside the parent link, never a fake clickable pill inside it.
- Whole-card links whose accessible name is the whole card; nested links inside a card link.
- Eyebrow labels, 01/02/03 badges and other template habits: leave them out unless the client asks for them.

## Content before layout

A form or section is only as useful as its purpose is clear. Ask what the owner wants people to do, then shape fields, choices, follow-up and thank-you text around that (see the cause-driven form in `02-forms-and-email.md`). Copy stays in the client's facts; missing facts become questions for the client.

# Handing over to a non-technical owner

The person applying your work clicks through a hosting panel. Write so they never guess.

## Every handover has

1. One line on what changed, in the owner's words ("the three brand cards sit side by side again").
2. Why, when it is not obvious (the cause of a bug, a rule you followed).
3. A table: file → exact server path, with "new" or "replace".
4. The upload order when it matters.
5. The check: which URL to open, "press Cmd+Shift+R", and what they should see.
6. What you could not verify (phone width below 500 px, email delivery, live behaviour).
7. Open choices as numbered questions, recommendation first, as the last thing in the reply.

## When they ask "which lines?"

Show before → after for each changed line with its line number and file, and a short "how to change it yourself next time" (which constant, which search term, bump the `?v=` number). Teach the pattern once; they will reuse it.

## Panel instructions

Name every click: "File Manager → domains → <domain> → public_html → Upload → choose the file → Overwrite". Answer yes/no questions about a screenshot with "Yes" or "No" first, then one sentence.

## Messages to the client (WhatsApp style)

Short, warm, numbered questions, no jargon:

> Hi Mme X, for the charity event on the website:
> 1. Where can people drop off pads?
> 2. Do you also accept money donations?
> 3. Run date and place, if known yet?

## Deliverable folders

One new folder per task, named for the task (`carwash-own/`, `FIX-brand-cards/`). When a newer folder replaces an older one, say which older folders are stale.

# Tests and memory

## Tests encode the client's rules

Write a test for each standing rule and behaviour, in the client's words: "the second branch shows as coming soon, not as a link", "the brand cards open in the same tab", "the services page uses its own stylesheet, not the shared one". Run the whole suite before every handover and report the count.

When the client changes a rule, change the test to the new rule in the same edit and rename it to say so. A failing test after a requested change is a rule to update, not a bug to hide; a failing test in an area you did not touch is a real regression.

Useful shapes:
- fetch the page from a local server and assert on markup (menu links in order, `disabled`, no nested `<a>`, stylesheet list);
- fetch the CSS and assert a rule is present or gone;
- build the static copy into a temp folder and check its output;
- request every image a page references and expect 200.

## Memory

Keep the ledger in `NOTES.md` at the project root (create it if missing; also use your tool's memory if it has one), one fact per entry:
- **standing rules**: the client's words, the date, why;
- **project facts**: where things live, what is live versus local, which folder is current;
- **gotchas**: anything that cost more than one attempt.

Update an entry when it changes; delete it when it turns out wrong. Read the notes at the start of every session. Commit and push only when the person asks.

# Static sites and deploys (Next.js / Astro export, Vercel, Netlify)

For sites built from source into plain files and deployed by a command or a git push. A site with a running server, CMS, database or uploads belongs to the `app-hosting` skill.

## Shape of the project
- **One source of facts.** Every name, number, address, date and link lives in one content file (`src/content/site.ts` or similar); pages read from it. A changed phone number is a one-line edit, and tests can check the facts in one place.
- **One component per folder** with its own stylesheet; shared tokens (colours, radii, spacing, fonts) in one global stylesheet as CSS custom properties.
- **Static export settings** (Next.js): `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`. The build writes `out/`, which any host can serve.
- **Keep dev and build apart.** Running `next build` while `next dev` runs corrupts the shared `.next` folder ("Cannot find module './682.js'"). Give dev its own folder:
  ```js
  const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");
  module.exports = (phase) => ({ /* … */ distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next" });
  ```
  and ignore both folders in git.

## The ship loop
1. Build. 2. Run the tests against the built files. 3. Look at the changed pages (screenshots at phone and desktop width). 4. Commit with a message that says what changed for a visitor. 5. Push. 6. Deploy (`vercel --prod --yes`). 7. Request the live URL and grep for the change.

A failing step stops the loop; fix and restart from that step.

## Standing deploy permission
Deploying is outward-facing, so by default it waits for the person's word. Some owners say "always push and deploy, never ask again". Record that in the ledger with their words and the date, scoped to that one project, then run the full loop after every change without asking. It never carries over to another project.

## Traps already paid for
- **Cached 404 right after a deploy.** A URL requested while the deploy was still rolling out can stay "404" at the CDN for a short while. Check the same path with a query string (`?x=1`): 200 there means the page is fine and the cache will clear on its own.
- **Tests must ignore framework script payloads.** Next.js embeds page data in `<script>` tags, so a "forbidden phrase" test can match text that is not on the page. Strip `<script>…</script>` before matching.
- **`srcset` holds several URLs.** A link-checker that reads `src|href|srcset` must split `srcset` on commas and check each URL.
- **React attribute case.** Static HTML may keep `dateTime` rather than `datetime`; match attribute names case-insensitively in tests.
- **Git hosting integration.** If the host's GitHub app has no access to the repo owner, `vercel git connect` fails. Keep deploying with the CLI and tell the owner the one dashboard step that turns on automatic deploys.
- **No `gh` CLI?** Create a repo through the GitHub REST API with the token already in the system keychain; never ask the person to paste a token into chat.

## Moving the domain later
Links that leave the site (calendar invites, share links, PayPal return URLs) must point at the address that is live today. Keep it in one setting (`site.liveUrl`) and change it once when the real domain moves over.

# Donations and payments

For charities and small businesses taking money through their site. The money is real and the trust is fragile: every button does exactly what it says.

## The giving block
- **Show only real ways to give**, each one tap away: bank transfer (EFT), card or instant EFT through a payment page (Yoco, PayFast, Stripe Payment Link), PayPal.
- **Bank details as a definition list** with a Copy button beside the account number and branch code. Copy the digits without spaces, show them with spaces. Announce "copied" to screen readers, and show a visible message if copying fails.
- **The reference** donors must use (for example "your full name") sits with the bank details, not in a footnote.
- **Amount buttons only if the payment page accepts the amount.** If it cannot (most fixed links cannot), show the three ways to give instead of fake presets.
- **Honest wording.** No "every cent reaches people in need" (it implies no costs). No "your gift goes to this project" unless gifts can actually be earmarked; say "gifts support all of our work, including this".
- **A thank-you page** (`/donate/thank-you/`, not indexed) for payment providers to return donors to: thanks, receipt comes by email, who to contact, what to do next.

## PayPal for an organisation
- **Read the account before touching it**: owner name and country (Account owner information), primary currency (Money, banks and cards), linked bank, existing buttons. PayPal does not hold some currencies (for example South African rand): donations arrive in USD or EUR and convert on withdrawal. In South Africa, withdrawals go through FNB.
- **Check where the site's current button points.** A button copied from an older site may belong to a different account; compare it with the account's own button list before keeping it.
- **Identity and stakeholder checks belong to the account holder.** Beneficial owners and directors must match government IDs; these are legal declarations. Never fill them in, never type passwords or one-time codes, never accept credentials in chat. Sign-in happens in the person's own browser tab.
- **The Donate button waits for verification.** Until then, a Payment Link with a customer-set amount works as a stopgap. Name it "Donation to …", turn off shipping address, set the auto-return URL to the thank-you page, and tell the owner the trade-off (pay wording, possibly higher fees, money may be held until verification). Replace it with a Donate button once verified.
- **Test with a small real payment** from another account or card, and confirm the donor lands on the thank-you page. Until then the item stays "unverified, pending your test".

## Card payment pages (Yoco, PayFast and similar)
Link to the organisation's own hosted page; never build a card form on the site. Note on the button that it opens the provider's secure page.

---

<!-- skill: site-tests -->
> **When to use:** Writes and runs tests for a website against its built output, test first for every behaviour change, so client rules, facts and features stay true after every edit. Use when adding a feature, fixing a bug, changing content rules, or when asked for tests, TDD or "make sure it keeps working".


# Site tests

Test what visitors get: the built HTML, files and links, not the framework internals. Tests run in seconds with Node's built-in runner and no extra packages.

## Loop for every behaviour change
1. **Write the test first** and run it: it must fail for the right reason (the feature is missing, not a typo in the test).
2. **Make the smallest change** that turns it green.
3. **Run the whole suite**, then build and look at the page.
4. A test that fails after a deliberate change gets updated in the same commit, with the reason in the commit message.

*Done when* the new test was seen failing, then passing, and the full suite is green.

## Skeleton

```js
// tests/site.test.mjs   run with: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const OUT = new URL("../out/", import.meta.url).pathname;
// the page's own markup, without framework script payloads that would cause false matches
const page = (p) => readFileSync(join(OUT, p, "index.html"), "utf8").replace(/<script[\s\S]*?<\/script>/g, "");
const pages = ["", "about", "contact"];
```

## What to test (pick what the site has)
- **Every page builds** and has one `h1`, a title, a description and a skip link.
- **Facts** the owner gave appear where they belong (phone, bank details, address), and invented claims do not ("thousands of families helped" with no source).
- **Links and images resolve**: every internal `href`, `src` and each URL inside `srcset` (split on commas) points at a built file.
- **Images** have alt text, width and height, and stay under a size budget (for example 200 KB).
- **Menus**: the order the owner chose, and exactly one item marked `aria-current="page"` per page.
- **Client rules** from the ledger, phrased as tests ("WhatsApp only on the car-wash page", "links open in the same tab").
- **Features at their contract**: a mailto carries the subject and CRLF line breaks; a directions link holds the right coordinates; a video element is absent until play is pressed; a gallery renders its first three items and a "Show more" button; an empty "upcoming events" list shows an honest note.
- **Dates and times**: `<time>` carries a machine date; match attribute names case-insensitively (`date[Tt]ime`).

## Rules
- Tests read files; they never hit the live site or the network.
- One behaviour per test, named in plain words so a failure reads like a sentence.
- Never fake data in content files to make a test pass; preview features with a sample locally, then remove it before committing, and check it is gone.

---

<!-- skill: visual-direction -->
> **When to use:** Sets or rebuilds a website's look from the owner's brand and any reference design they like, as a small token system (colours, type, shape) applied consistently across every page. Use when an owner says "make it look like this", "use our original colours", "redesign", "change the colour of this section", or when a site looks generic.


# Visual direction

The owner's taste and brand lead; your job is to turn them into a system that is consistent, accessible and quick to change.

## 1. Collect the inputs
- **Brand truth**: the logo's colours, the current or original site's colours and fonts. Read them from the live stylesheets rather than guessing from screenshots: theme builders expose them as CSS variables (for example `--awb-color1…8`, `--primary_color`, `--link_color`, `--footer_bg_color`). Also check what the page actually renders, because inline section colours can override the theme (a theme may say golden while the real top bar is blue).
- **A reference design**, if the owner sent one: list its parts (top bar, header, hero, donation band, collage, cards) and its signature moves (uppercase condensed headings, one highlighted phrase, a band overlapping the hero).
- **Content truth**: what real photos, facts and features exist (see honest-content). A layout slot with nothing real to fill it gets dropped or redesigned, never faked.
- *Done when* you have a palette with sources, a parts list and the gaps.

## 2. Map the reference onto real content
For each part of the reference, name what fills it, and decide what to change:
- A stat badge ("4M+ donated") becomes a true fact ("Caring since 2015") or goes.
- Amount buttons become real ways to give if the payment page cannot take an amount.
- Small labels above headings (eyebrows) are usually noise: drop them and let the heading speak.
- Long quotes stay in normal case even if the reference shouts in capitals.

Ask the owner only about real choices (where a new button goes, what a badge says), with your recommendation first.

## 3. Write the tokens, once
In one global stylesheet:
- **Colour roles**: page, surface, pale section, text, secondary text, lines, dark band, main accent and its hover, and an accent-as-text shade.
- **Contrast rules**: check every pairing. Bright brand colours (golden, amber, logo blue and green) are usually fills with dark text on them; as text on white they fail (around 2:1). Make a darker shade of the accent for small text and links (at least 4.5:1).
- **Type**: a readable body face (for low-vision readers, Atkinson Hyperlegible) and one display face for headings, self-hosted. Display sizes up to about 6rem; body measure 65–75 characters.
- **Shape**: one radius for controls (pills, if that is the reference), one for panels, one for photos; shadows only with offset and blur.
- **Highlight**: one phrase per heading, as a marker stroke behind dark text on light backgrounds, as accent-coloured text on dark backgrounds.

## 4. Apply everywhere
Header, footer, buttons, links, focus rings, text selection, page-title bands and inner pages all use the tokens; a half-restyled inner page reads as unfinished. Use brand colours with meaning (for example green for relief work, blue for long-term work) rather than at random.

## 5. Verify
Screenshots at phone and desktop width next to the reference, a contrast check of every new pairing, and a design-review pass. When the owner changes one section's colour ("make this green"), change the token use for that section only, check its contrast, and leave the rest alone.

## Record it
Write the palette with its sources, the type and the signature moves into the project's design notes (`DESIGN.md`), dated, so the next change keeps the system.

---

<!-- skill: web-animation -->
> **When to use:** Chooses and builds website animation that fits the section it lives in, from a catalogue of 31 effect types (scroll storytelling, self-drawing SVG, morphing, kinetic type, parallax, page transitions, loaders, skeletons, 3D tilt, glass, WebGL, AR and more), each with runnable code, a reduced-motion version and a performance budget. Use when asked to animate a page or section, add "beautiful animations", pick an effect, or fix motion that feels busy, slow, cheap or out of tone.


# Web animation

Motion earns its place when it explains something, points at the one thing that matters, or carries the subject's own character. Everything else is noise that costs battery, patience and trust. The work is choosing **one** focal moment per section and letting everything around it simply arrive.

Files in this skill:
- `playbooks/catalogue.md`: the 31 effect types, each with what moves, when it fits, when it doesn't, cost and the reduced-motion version.
- `snippets/NN-name.html`: one runnable demo per effect (open `snippets/index.html` for the gallery). Copy the marked block into the site.
- `snippets/motion-audit.js`: paste into the browser console to measure what a section really animates.
- `snippets/check.mjs`: `node snippets/check.mjs` checks every snippet keeps the rules below.

## 1. Read the section
Before touching motion, write one sentence each:
- **Job:** what should the visitor notice or do here? (call, read, compare, trust, feel welcome)
- **Tone:** sales and play, calm and professional, or serious and caring (health, violence, grief, money worries).
- **Motif:** what shape, symbol or object belongs to this subject? (a campaign ribbon, a route line for a transport firm, a brand mark, a product)

*Done when* the three sentences exist. If the job is "read" or "act", motion must never delay the text or the button.

## 2. Choose one focal effect
Pick from `playbooks/catalogue.md` with this order of preference:
1. **The motif, animated**: the subject's own symbol drawing, morphing or assembling (self-drawing stroke, line illustration, logo reveal, morph). Specific beats generic every time.
2. **Feedback that helps the job**: a microinteraction or animated icon on the one control that matters.
3. **Structure the visitor needs**: scrollytelling, a carousel with snap, a page transition, a skeleton.
4. **Atmosphere** (ambient background, gradients, glass, 3D) only when the brand is about mood and the content stays perfectly readable.

Tone filter (lesson from a gender-based-violence awareness section): for serious subjects, cut counters that tick up, sheens over photos of people, confetti, bounces, glows and anything that looks like a product launch. Keep one quiet, meaningful movement and put the help (phone number, next step) first.

Supporting motion around the focal moment is limited to: content arriving once (fade plus a short rise, 0.5–0.6 s, as one block), and state feedback on controls.

*Done when* you can name the focal effect, why it belongs to this subject, and what it replaces.

## 3. Build it
Open the matching snippet, read its comments, copy the marked block. Keep these rules; `check.mjs` tests the snippets for them and you should hold the site to the same:
- **Visible by default.** The resting state is the finished state. Hidden start states live behind a `.js` class on `<html>` and inside `@media (prefers-reduced-motion: no-preference)`, so a failed script or a reduced-motion visitor still sees everything.
- **Cheap properties.** Animate `transform`, `opacity`, `stroke-dashoffset`, `clip-path`, `filter` on small areas. Never `width`, `height`, `top`, `left` or margins.
- **Timing by distance and weight.** 100–150 ms feedback; 150–300 ms state change; 300–500 ms panels and transitions; 500–800 ms a focal entrance; up to about 1.5 s for a drawing or a story beat. Exits faster than entrances.
- **Easing.** Arrivals decelerate (`cubic-bezier(.16,1,.3,1)`); drawings ease in and out (`cubic-bezier(.65,0,.35,1)`). Overshoot (values above 1) only when bounce is part of the brand, never by reflex.
- **Stagger only real lists**, and keep the whole stagger under about 300 ms. A section of paragraphs is not a list.
- **Loops pause off screen.** Any infinite animation gets an IntersectionObserver that sets `animation-play-state: paused` when out of view, and stops when the tab is hidden.
- **Play once.** Entrances run the first time the section is seen, then unobserve.
- **No dependencies for what CSS, SVG and a few lines of JS can do.** Libraries only for real 3D, AR or physics, loaded on the page that needs them.

## 4. Reduced motion
`prefers-reduced-motion: reduce` gets the finished state with no movement: drawings already drawn, carousels static with buttons, parallax flat. Keep meaningful feedback (colour, opacity, a tick appearing). Never only shorten durations.

## 5. Verify
Serve the built site and look at the section in a real browser (headless Chrome without a GPU can stall animations and IntersectionObserver; if frames don't advance, use a normal browser window).
- Paste `snippets/motion-audit.js` into the console after scrolling the section into view. It lists every running animation and transition with duration, delay, easing and iterations, and flags infinite loops, overshoot easing and sequences longer than 1.5 s.
- Screenshot at about 0.3 s, 1 s and 3 s after the section enters view: text must be readable at 0.3 s.
- Repeat at phone width (390 px) and with reduced motion emulated (DevTools Rendering panel, or CDP `Emulation.setEmulatedMedia` with `prefers-reduced-motion: reduce`).
- Scroll away and check loops report `paused`.

*Done when* the audit shows one focal effect, no loop running off screen, no unintended overshoot, the whole sequence under about 1.5 s, text readable at once, and the reduced-motion view complete and still.

## 6. Hand over
Tell the owner in one or two lines what moves and why ("the campaign ribbon draws itself once; everything else stays still so the helpline is easy to find"), and that visitors who turn off motion on their device see it at rest.

# Animation catalogue: 31 effect types

Each entry: **what moves**, **fits**, **avoid when**, **cost** (light: CSS/SVG only; medium: some JS or paint work; heavy: WebGL, video or a library), **reduced motion**, and the runnable snippet. Effects are grouped by the job they do, so you can start from the section's job rather than from a trend.

---

## A. Story and structure

### 02 Scrollytelling
- **What moves:** a pinned figure changes (image, chart, map highlight) as text steps scroll past it.
- **Fits:** explaining a process, an impact report, a journey ("how a donation becomes a food parcel").
- **Avoid when:** the content is short; it hijacks scroll on phones if the steps are long.
- **Cost:** light to medium (IntersectionObserver, no scroll listeners).
- **Reduced motion:** steps swap instantly; no cross-fades longer than 150 ms.
- **Snippet:** `02-scrollytelling.html`

### 15 Horizontal and vertical scrolling (snap, carousels, scroll-linked progress)
- **What moves:** a row of cards snaps into place; a progress bar or image moves with scroll position.
- **Fits:** galleries, steps, testimonials, product ranges on phones.
- **Avoid when:** the cards hold information everyone must see (people miss off-screen cards); never autoplay.
- **Cost:** light (CSS scroll-snap; `animation-timeline: scroll()` with a static fallback).
- **Reduced motion:** snapping stays (it is not animation), scroll-linked movement switches off.
- **Snippet:** `15-scroll-snap.html`

### 22 Page transitions
- **What moves:** the old view fades or slides into the new one; a shared element (a card photo) grows into the detail page.
- **Fits:** multi-step flows, galleries opening a detail view, single-page apps.
- **Avoid when:** it delays navigation; keep it under 300–400 ms.
- **Cost:** light with the View Transitions API (falls back to an instant change where unsupported).
- **Reduced motion:** instant change, or a 150 ms cross-fade.
- **Snippet:** `22-page-transitions.html`

### 23 Hero entrance
- **What moves:** the first screen's headline, image and button arrive in one short, rehearsed sequence.
- **Fits:** campaign and launch pages where the first second sets the tone.
- **Avoid when:** it hides the headline or the button for more than about half a second; never on every section down the page.
- **Cost:** light.
- **Reduced motion:** everything present at load.
- **Snippet:** `23-hero-entrance.html`

---

## B. Line, shape and symbol

### 07 Line illustration
- **What moves:** a thin-line drawing (a building, a route, a person) draws itself in a few strokes.
- **Fits:** explaining a service, empty states, a friendly loader, "how it works" sections.
- **Avoid when:** the drawing is decoration with no link to the subject.
- **Cost:** light (SVG strokes).
- **Reduced motion:** shown fully drawn.
- **Snippet:** `07-line-illustration.html`

### 08 Self-drawing stroke
- **What moves:** one SVG path draws from start to end (a signature, a ribbon, a logo outline, an underline).
- **Fits:** the subject's own symbol: an awareness ribbon, a brand mark, a hand signature on a founder's letter. The best default for serious or caring sections.
- **Avoid when:** the shape is unrecognisable until finished and the drawing takes longer than about 1.5 s.
- **Cost:** light (`pathLength="1"` plus `stroke-dashoffset`).
- **Reduced motion:** drawn at rest.
- **Snippet:** `08-self-drawing-stroke.html`

### 09 Morphing
- **What moves:** one shape turns into another (play into pause, a menu into a close cross, a seed into a tree).
- **Fits:** state changes on a control; a two-beat story ("problem becomes solution").
- **Avoid when:** shapes have very different point counts (the morph turns to mush).
- **Cost:** light (SMIL `<animate>` on `d`, or CSS `d: path()` where supported).
- **Reduced motion:** swap the shape without the in-between.
- **Snippet:** `09-morph.html`

### 19 Isometric motion
- **What moves:** objects drawn on a 30-degree grid lift, slide or assemble, suggesting 3D without 3D.
- **Fits:** explaining systems, logistics, buildings, products with parts.
- **Avoid when:** you can't keep every object on the same isometric grid (mixed angles look broken).
- **Cost:** light (CSS transforms on a rotated plane).
- **Reduced motion:** static isometric scene.
- **Snippet:** `19-isometric.html`

### 21 Doodle
- **What moves:** a hand-drawn circle, arrow or underline scribbles itself around a word or button.
- **Fits:** friendly brands, education, pointing at the one thing to click.
- **Avoid when:** the tone is formal or serious.
- **Cost:** light (SVG stroke).
- **Reduced motion:** doodle shown at rest.
- **Snippet:** `21-doodle.html`

---

## C. Type

### 04 Expressive (kinetic) typography
- **What moves:** words or letters rise, unmask, change weight or slide in rhythm with the message.
- **Fits:** a single headline on a campaign or event page; a short statement.
- **Avoid when:** applied to body text, or when screen readers would read split letters one by one (keep the real text in one element and hide the visual copy from assistive tech).
- **Cost:** light.
- **Reduced motion:** the headline is simply there.
- **Snippet:** `04-kinetic-type.html`

---

## D. Atmosphere

### 06 Ambient background motion
- **What moves:** slow, soft gradients or blurred shapes drift behind content.
- **Fits:** calm brands, wellness, product pages with a lot of space.
- **Avoid when:** text sits on it at low contrast, or it would run while the visitor reads a long page (pause off screen, keep it very slow).
- **Cost:** medium (large painted layers; keep it to one section and animate `transform` only).
- **Reduced motion:** still gradient.
- **Snippet:** `06-ambient-background.html`

### 17 Liquid motion
- **What moves:** a shape ripples or wobbles like liquid (SVG turbulence and displacement), or a blob changes outline.
- **Fits:** drinks, water, beauty, playful product brands.
- **Avoid when:** applied over text or faces; filters are expensive over large areas.
- **Cost:** medium (SVG filters; keep the area small).
- **Reduced motion:** still shape.
- **Snippet:** `17-liquid.html`

### 18 Animated gradients
- **What moves:** colours shift slowly across a button, border or banner.
- **Fits:** drawing the eye to the one call to action, a brand moment.
- **Avoid when:** more than one element on screen does it; gradient text that hurts contrast.
- **Cost:** light (`@property` angle or `background-position`).
- **Reduced motion:** a single still gradient.
- **Snippet:** `18-animated-gradient.html`

### 20 Background patterns
- **What moves:** a repeating pattern (dots, lines, brand shapes) drifts behind a band of content.
- **Fits:** section dividers, empty hero areas, brand textures.
- **Avoid when:** it competes with text; patterns that flicker at high speed can trigger discomfort.
- **Cost:** light (`background-position`), paused off screen.
- **Reduced motion:** still pattern.
- **Snippet:** `20-background-pattern.html`

---

## E. Brand and interface feedback

### 10 Animated logo
- **What moves:** the brand mark assembles, unmasks or draws once, usually in the header or on a loading screen.
- **Fits:** first visit, a brand launch, a video outro.
- **Avoid when:** it replays on every page load or delays navigation.
- **Cost:** light.
- **Reduced motion:** static logo.
- **Snippet:** `10-logo-reveal.html`

### 11 Animated icons
- **What moves:** an icon changes to show a new state: menu to close, heart filling, tick drawing, bell nudging once.
- **Fits:** toggles, saves, likes, notifications.
- **Avoid when:** it loops on its own; icons should move because something happened.
- **Cost:** light.
- **Reduced motion:** swap the icon instantly, keep the colour change.
- **Snippet:** `11-animated-icons.html`

### 12 Microinteractions
- **What moves:** a button presses in, a field shows a tick when valid, "Copied" confirms a copy.
- **Fits:** every form and important button. The highest-value motion on most sites.
- **Avoid when:** it takes longer than about 200 ms; feedback that lags feels like an error.
- **Cost:** light.
- **Reduced motion:** keep the state change (colour, text, tick) without movement.
- **Snippet:** `12-microinteractions.html`

### 26 Hover reveal
- **What moves:** a card shows extra detail (price, summary, button) on hover or keyboard focus.
- **Fits:** dense grids where details are secondary.
- **Avoid when:** the detail is essential (touch screens have no hover; show it there by default).
- **Cost:** light.
- **Reduced motion:** reveal without sliding.
- **Snippet:** `26-hover-reveal.html`

---

## F. Depth and material

### 14 Faux 3D
- **What moves:** a flat card tilts towards the pointer with perspective; layers separate slightly.
- **Fits:** product cards, tickets, membership cards, a single feature image.
- **Avoid when:** on touch-only devices (no pointer to follow) or on many cards at once.
- **Cost:** light (pointer events throttled with requestAnimationFrame).
- **Reduced motion:** flat card.
- **Snippet:** `14-faux-3d-tilt.html`

### 27 Neumorphism (soft extrusion)
- **What moves:** controls look pressed out of the background and sink when pressed.
- **Fits:** a small set of toggles or a dial in a calm, single-colour interface.
- **Avoid when:** contrast matters (it usually fails it); never for whole layouts. Out of fashion; use sparingly.
- **Cost:** light.
- **Reduced motion:** state change without the sink animation.
- **Snippet:** `27-neumorphic.html`

### 28 Glassmorphism
- **What moves:** a frosted, translucent panel sits over moving or colourful content.
- **Fits:** a menu or caption over a photo or video.
- **Avoid when:** text contrast drops; older phones struggle with large blurred areas.
- **Cost:** medium (`backdrop-filter`; provide a solid fallback).
- **Reduced motion:** background stays still; panel unchanged.
- **Snippet:** `28-glass.html`

### 29 Claymorphism
- **What moves:** soft, puffy, rounded shapes squash and spring back when tapped.
- **Fits:** children's products, games, playful onboarding.
- **Avoid when:** the brand or subject is serious.
- **Cost:** light.
- **Reduced motion:** colour change only.
- **Snippet:** `29-clay.html`

---

## G. Characters and media

### 13 Character animation
- **What moves:** a simple illustrated character blinks, waves or reacts.
- **Fits:** mascots, children's services, friendly error and empty states.
- **Avoid when:** it loops forever beside reading material; let it react to the visitor instead.
- **Cost:** light (SVG parts with transform origins).
- **Reduced motion:** still pose.
- **Snippet:** `13-character.html`

### 16 Mixed media
- **What moves:** a photo, drawn shapes, type and grain texture reveal together as a collage.
- **Fits:** youth brands, events, editorial features.
- **Avoid when:** the photo carries information that the overlays hide.
- **Cost:** light to medium.
- **Reduced motion:** collage at rest.
- **Snippet:** `16-mixed-media.html`

### 30 Flipbook
- **What moves:** pages turn in 3D like a brochure or menu.
- **Fits:** catalogues, menus, annual reports where the paper feel matters.
- **Avoid when:** it replaces a readable page (always offer the plain text or PDF too).
- **Cost:** light (CSS 3D), with keyboard and button controls.
- **Reduced motion:** pages switch without turning.
- **Snippet:** `30-flipbook.html`

### 31 Stop-motion
- **What moves:** a short sequence of hand-made frames plays in steps, like clay or paper animation.
- **Fits:** craft brands, food, a nostalgic moment.
- **Avoid when:** frames are heavy images (use one sprite, few frames).
- **Cost:** light (`steps()` on a sprite).
- **Reduced motion:** first frame only.
- **Snippet:** `31-stop-motion.html`

---

## H. Waiting

### 24 Skeleton screens
- **What moves:** grey placeholders in the shape of the coming content shimmer softly until it loads.
- **Fits:** lists, cards and dashboards that load data.
- **Avoid when:** the wait is under about 300 ms (it causes a flash) or the shape doesn't match the content.
- **Cost:** light.
- **Reduced motion:** still placeholders, no shimmer.
- **Snippet:** `24-skeleton.html`

### 25 Loading animations
- **What moves:** a spinner or progress bar shows work is happening.
- **Fits:** submits, uploads and payments longer than about a second; prefer a real progress bar when progress is known.
- **Avoid when:** used as a splash screen in front of a page that has already loaded.
- **Cost:** light. Announce the state to screen readers (`aria-busy`, a live region).
- **Reduced motion:** a slower pulse or the text "Loading…"; progress bars still fill.
- **Snippet:** `25-loader.html`

---

## I. Immersive and shared

### 01 Real-time 3D rendering
- **What moves:** a scene drawn by the GPU (WebGL or WebGPU) that the visitor can turn or explore.
- **Fits:** products where shape matters (furniture, cars, devices), data art, a single flagship moment.
- **Avoid when:** a photo would do; on pages people open on slow phones and data bundles. Load it only on the page that needs it, pause it off screen, offer a still image.
- **Cost:** heavy.
- **Reduced motion:** still frame, no auto-rotation.
- **Snippet:** `01-realtime-3d.html` (plain WebGL, no library)

### 03 AR and VR motion
- **What moves:** a 3D model the visitor can place in their own room through the phone camera (AR), or explore in a headset (VR).
- **Fits:** products that must be seen at real size (furniture, appliances, art, cars).
- **Avoid when:** there is no proper 3D model; always keep photos as the main content.
- **Cost:** heavy (a 3D model file plus a viewer library such as Google's `<model-viewer>`; AR works on supported phones only).
- **Reduced motion:** no auto-rotate; the visitor turns it by hand.
- **Snippet:** `03-ar-3d-model.html`

### 05 Real-time shared animation
- **What moves:** several people see the same live objects move (cursors, reactions, a shared whiteboard).
- **Fits:** workshops, classrooms, live events, collaborative tools.
- **Avoid when:** there is no server to relay changes; mind privacy (never show names without consent).
- **Cost:** medium (a WebSocket or real-time service for real users; the snippet syncs between tabs with `BroadcastChannel` to show the pattern).
- **Reduced motion:** positions jump instead of gliding.
- **Snippet:** `05-shared-live.html`

---

## Choosing quickly

| Section job | Tone: serious, caring | Tone: professional | Tone: playful, sales |
|---|---|---|---|
| Make a cause or brand felt | 08 self-drawing symbol | 10 logo reveal, 08 | 04 kinetic type, 18 gradient |
| Explain how something works | 07 line illustration | 02 scrollytelling, 19 isometric | 13 character, 21 doodle |
| Get one action done | 12 microinteraction on the button | 12, 11 | 12, 18 on the button only |
| Show many items | 15 snap carousel (no autoplay) | 15, 26 hover reveal | 14 tilt, 30 flipbook |
| Cover a wait | 25 progress with text | 24 skeleton | 25, 31 |
| Show a product's shape | photos first | 01 3D, 03 AR | 01, 03, 14 |
