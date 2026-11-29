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
