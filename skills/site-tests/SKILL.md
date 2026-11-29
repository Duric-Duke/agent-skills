---
name: site-tests
description: Writes and runs tests for a website against its built output, test first for every behaviour change, so client rules, facts and features stay true after every edit. Use when adding a feature, fixing a bug, changing content rules, or when asked for tests, TDD or "make sure it keeps working".
---

# Site tests

Test what visitors get: the built HTML, files and links, not the framework internals. Tests run in seconds with Node's built-in runner and no extra packages.

## Loop for every behaviour change
1. **Write the test first** and run it: it must fail for the right reason (the feature is missing, not a typo in the test).
2. **Make the smallest change** that turns it green.
3. **Run the whole suite**, then build and look at the page.
4. A test that fails after a deliberate change gets updated in the same commit, with the reason in the commit message.

*Done when* the new test was seen failing, then passing, and the full suite is green.

## Skeleton

```js
// tests/site.test.mjs   run with: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const OUT = new URL("../out/", import.meta.url).pathname;
// the page's own markup, without framework script payloads that would cause false matches
const page = (p) => readFileSync(join(OUT, p, "index.html"), "utf8").replace(/<script[\s\S]*?<\/script>/g, "");
const pages = ["", "about", "contact"];
```

## What to test (pick what the site has)
- **Every page builds** and has one `h1`, a title, a description and a skip link.
- **Facts** the owner gave appear where they belong (phone, bank details, address), and invented claims do not ("thousands of families helped" with no source).
- **Links and images resolve**: every internal `href`, `src` and each URL inside `srcset` (split on commas) points at a built file.
- **Images** have alt text, width and height, and stay under a size budget (for example 200 KB).
- **Menus**: the order the owner chose, and exactly one item marked `aria-current="page"` per page.
- **Client rules** from the ledger, phrased as tests ("WhatsApp only on the car-wash page", "links open in the same tab").
- **Features at their contract**: a mailto carries the subject and CRLF line breaks; a directions link holds the right coordinates; a video element is absent until play is pressed; a gallery renders its first three items and a "Show more" button; an empty "upcoming events" list shows an honest note.
- **Dates and times**: `<time>` carries a machine date; match attribute names case-insensitively (`date[Tt]ime`).

## Rules
- Tests read files; they never hit the live site or the network.
- One behaviour per test, named in plain words so a failure reads like a sentence.
- Never fake data in content files to make a test pass; preview features with a sample locally, then remove it before committing, and check it is gone.
