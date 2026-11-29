# Design review

## Critique

When asked to critique, run two independent assessments and keep them apart until both finish (separate sub-agents when the tool allows; otherwise say the run was single-context):

- **A, design review**: is it specific to this business or interchangeable? Nielsen's ten heuristics scored 0–4 (7 and 10 may be n/a on a landing page; renormalise the total), cognitive load (count the visible choices per screen), the emotional journey (peak, valleys, ending), strengths, 3–5 priority issues each with a concrete fix, persona red flags.
- **B, evidence**: the automated detector if one exists, DOM dumps, screenshots at four widths, every image URL loading and its weight, contrast of text over each photo. Mark false positives with the reason (full-width bands read as "flush", `clamp()` padding read as zero).

Then synthesise: where both agree, what only one saw, what was noise.

## Act on it

- **Fix now** what lies inside the task you were given (the photos you placed, the crop you chose, the button you added).
- **Ask** about the rest as numbered choices with your recommendation first (conversion paths, merging sections, copy claims). End the reply on that question.

## Recurring findings worth checking first

- One label, one behaviour: every "Get a free quote" should do the same thing.
- Too many contact buttons on the first phone screen (hero + sticky bar + floating button).
- Unverifiable brochure claims ("state-of-the-art") next to real photos.
- Sections that repeat the same facts; group boilerplate on a brand page.
- A button that does nothing: use a real `disabled` button with "Coming soon" outside the parent link, never a fake clickable pill inside it.
- Whole-card links whose accessible name is the whole card; nested links inside a card link.
- Eyebrow labels, 01/02/03 badges and other template habits: leave them out unless the client asks for them.

## Content before layout

A form or section is only as useful as its purpose is clear. Ask what the owner wants people to do, then shape fields, choices, follow-up and thank-you text around that (see the cause-driven form in `02-forms-and-email.md`). Copy stays in the client's facts; missing facts become questions for the client.
