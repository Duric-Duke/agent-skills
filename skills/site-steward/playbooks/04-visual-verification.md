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
