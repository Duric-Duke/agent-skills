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
