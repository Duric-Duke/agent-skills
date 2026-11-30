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
