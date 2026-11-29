---
name: visual-direction
description: Sets or rebuilds a website's look from the owner's brand and any reference design they like, as a small token system (colours, type, shape) applied consistently across every page. Use when an owner says "make it look like this", "use our original colours", "redesign", "change the colour of this section", or when a site looks generic.
---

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
