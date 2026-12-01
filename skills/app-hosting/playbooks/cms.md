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
