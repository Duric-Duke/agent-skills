---
name: design-review
description: Reviews a built website or page with two independent assessments (a design judgement and measured browser evidence), then fixes what they find. Use after any visible change, a redesign, or when someone asks "review", "critique", "is this good", "check the design" or "is it accessible".
---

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
