# Tests and memory

## Tests encode the client's rules

Write a test for each standing rule and behaviour, in the client's words: "the second branch shows as coming soon, not as a link", "the brand cards open in the same tab", "the services page uses its own stylesheet, not the shared one". Run the whole suite before every handover and report the count.

When the client changes a rule, change the test to the new rule in the same edit and rename it to say so. A failing test after a requested change is a rule to update, not a bug to hide; a failing test in an area you did not touch is a real regression.

Useful shapes:
- fetch the page from a local server and assert on markup (menu links in order, `disabled`, no nested `<a>`, stylesheet list);
- fetch the CSS and assert a rule is present or gone;
- build the static copy into a temp folder and check its output;
- request every image a page references and expect 200.

## Memory

Keep the ledger in `NOTES.md` at the project root (create it if missing; also use your tool's memory if it has one), one fact per entry:
- **standing rules**: the client's words, the date, why;
- **project facts**: where things live, what is live versus local, which folder is current;
- **gotchas**: anything that cost more than one attempt.

Update an entry when it changes; delete it when it turns out wrong. Read the notes at the start of every session. Commit and push only when the person asks.
