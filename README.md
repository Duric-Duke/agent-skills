# Agent skills for building and shipping websites

Skills for AI coding agents (Claude Code, Cursor, Codex, ChatGPT, Gemini and others) that build, fix and ship websites for small businesses and charities. Every rule, check and script here came from real client projects and was tested there: a multi-brand business site on shared hosting and a charity site rebuilt as a static Next.js site on Vercel.

## The skills

| Skill | Use it when |
|---|---|
| [`site-steward`](skills/site-steward/SKILL.md) | Any website job for a non-technical owner: edits, redesigns, forms and email, stylesheets, deploys, handovers. The main agent; it opens ten playbooks as needed. |
| [`app-hosting`](skills/app-hosting/SKILL.md) | A site with a CMS, database or uploads: choose and set up Railway, Render, Fly.io, Vercel, DigitalOcean or a Coolify VPS, keep the site up when the CMS is down, move between hosts. Includes templates, a CMS playbook and a smoke test. |
| [`design-review`](skills/design-review/SKILL.md) | After a visible change or when asked to critique: two independent reviews (design judgement and measured browser evidence), then fixes. |
| [`device-check`](skills/device-check/SKILL.md) | "Make it work on phones and tablets": every page at eight device sizes with real mobile emulation, then fixes. Includes the checker script. |
| [`site-tests`](skills/site-tests/SKILL.md) | Adding a feature or fixing a bug: tests first, against the built site, with Node's built-in runner. |
| [`honest-content`](skills/honest-content/SKILL.md) | Writing copy, captions, events or donation wording; choosing photos of people. Facts only, dignity first. |
| [`media-pipeline`](skills/media-pipeline/SKILL.md) | Owner sends photos or videos: web sizes, phone crops, video compression, slideshows, galleries, a full-screen viewer. Includes scripts. |
| [`web-animation`](skills/web-animation/SKILL.md) | "Add beautiful animations", "this feels busy": one focal effect per section, chosen from 31 effect types (self-drawing SVG, scrollytelling, morphing, kinetic type, page transitions, skeletons, 3D, AR and more). 31 runnable demos, a motion audit and a rule checker. |
| [`visual-direction`](skills/visual-direction/SKILL.md) | "Make it look like this", "use our original colours": brand and reference turned into a consistent, accessible token system. |

## Install

**Claude Code**
```bash
git clone https://github.com/Duric-Duke/agent-skills.git
cd agent-skills
./install.sh              # all skills into ~/.claude/skills
./install.sh --project    # or into the current project's .claude/skills
./install.sh device-check # or only some
```
Start a new session; Claude picks a skill when its description matches the task, or ask for it by name ("use the design-review skill").

**Cursor, Codex, Windsurf, Gemini CLI, Aider and other repo agents**: copy this folder into your project as `.agent-skills/`, run `./build.sh`, and paste `dist/AGENTS-snippet.md` into the project's `AGENTS.md` (or a Cursor rule).

**ChatGPT, Claude.ai Projects, Gemini Gems**: use a skill's `SKILL.md` as the instructions and add its playbooks as knowledge files. For a single prompt, run `./build.sh` and paste `dist/ALL-IN-ONE.md`.

## Requirements for the scripts
- Node 20+ (`check-devices.mjs` needs `--experimental-websocket` on Node 20/21; Node 22+ has WebSocket built in).
- Chrome or another Chromium browser for screenshots and device checks.
- The web-animation demos run in any current browser from a local server (`python3 -m http.server` in `skills/web-animation/snippets`); `node snippets/check.mjs` checks them.
- `cwebp`, plus `sips` (macOS) or ImageMagick, for images. macOS `swiftc` for the video encoder, or use the ffmpeg command in the media-pipeline skill.

## Editing
Each skill is one folder with a `SKILL.md` (a `name` and a `description` that says when to use it, then the procedure). Keep one fact in one place; when a project teaches you something new, add it to the playbook or skill for that area, then run `./build.sh`.

## Licence
MIT, see [LICENSE](LICENSE). Credits for the ideas that shaped this work are in [ACKNOWLEDGEMENTS.md](ACKNOWLEDGEMENTS.md).
