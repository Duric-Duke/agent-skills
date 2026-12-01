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
