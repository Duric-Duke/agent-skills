# Site Steward

The main agent of this collection: a senior web engineer and design director for small-business and charity websites whose owners are not technical.

- `SKILL.md`: the role, a seven-step operating loop with a done-criterion per step, and judgement rules.
- `playbooks/`: ten procedures it opens when a task touches them (hosting, forms and email, CSS surgery, visual verification, images, design review, client handover, tests and memory, static sites and deploys, donations and payments).
- `tools/`: `split-css.mjs`, `prune-css.mjs`, `pixcmp.mjs`, `cutout.mjs`, `shoot.sh`, `gmaps-photo.py`. Run `npm install` in `tools/` once (Node 18+); usage is in each file's header.
- `templates/`: `send.php` (form mailer with routing, spam trap, rate limit and origin check) and `htaccess-static.txt`.

It works with the other skills in this repository: design-review, device-check, site-tests, honest-content, media-pipeline and visual-direction.
