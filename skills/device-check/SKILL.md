---
name: device-check
description: Proves a website works on phones, tablets and desktops by opening every page at eight real device sizes with mobile emulation and fixing what breaks. Use when asked to make a site "work on mobile", "responsive", "compatible with phones and tablets", or before shipping a layout change.
---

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
