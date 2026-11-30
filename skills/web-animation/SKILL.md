---
name: web-animation
description: Chooses and builds website animation that fits the section it lives in, from a catalogue of 31 effect types (scroll storytelling, self-drawing SVG, morphing, kinetic type, parallax, page transitions, loaders, skeletons, 3D tilt, glass, WebGL, AR and more), each with runnable code, a reduced-motion version and a performance budget. Use when asked to animate a page or section, add "beautiful animations", pick an effect, or fix motion that feels busy, slow, cheap or out of tone.
---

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
