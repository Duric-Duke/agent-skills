# Forms and email on shared hosting

A static site sends forms through a small PHP mailer (`templates/send.php`): the page posts JSON to `/api/<form>`, `.htaccess` rewrites that to `send.php?form=<form>`, PHP checks it and calls `mail()`. If sending fails, the page falls back to opening the visitor's email app, so no message is lost.

## Mailer rules (all in the template)

- POST only; reject other `Origin`s with 403.
- Re-check every field on the server; reply 400 with a short message.
- Honeypot field (`website`): if filled, reply 200 and send nothing.
- Rate limit per visitor (5 per 10 minutes) with a temp file keyed by a hash of the IP; reply 429.
- Strip CR/LF from anything that reaches a header; base64-encode the UTF-8 subject.
- `Reply-To` = the customer's email, `From` = an address on the site's own domain, `-f` envelope sender.
- Route by topic: one constant per destination at the top of the file (`TO_GROUP`, `TO_TOURS`). The destination address is the owner's decision: ask which mailbox receives each form, per page.
- Reply JSON with a real status (200/400/403/405/429/502).

## "It says sent, but nothing arrives": trace the chain

Cheapest first; stop at the first break. Run the checks yourself wherever you can (curl, dig, reading files); ask the person only for what needs their eyes or their login.

0. **Spam/Junk** in the receiving mailbox: ask for a yes/no.
1. **Page**: the form carries `data-api="/api/enquiry"`; without it the page only opens the email app.
2. **Script**: shows "Thank you" only after `res.ok` from the server, and falls back to `mailto:` otherwise. A script that thanks before or regardless of the reply produces exactly this symptom.
3. **Rewrite**: `curl -si https://site/api/enquiry` answers 405 `{"ok":false}`; a 404 page means the `.htaccess` rule is missing.
4. **Mailer**: POST a test JSON body with `Origin: https://site` and expect 200. Read the destination constants: the most common cause is mail going to a different address than everyone assumes.
5. **Spam trap**: the honeypot field must be off-screen, `tabindex="-1"`, `autocomplete="off"`, `aria-hidden`; browser autofill filling it gets a silent fake success.
6. **Delivery**: the server accepted the mail; now DNS, mail logs and mailboxes decide (below). `mail()` returning true only means the server queued it.

If the person must look themselves (status codes), give clicks: in Chrome press Cmd+Option+I (Ctrl+Shift+I on Windows), click **Network**, send the form, click the row named `enquiry`, read **Status**. Or ask for a screenshot of that panel. Status: 200 accepted (check delivery), 403 wrong origin, 404 rewrite missing, 429 too many tests, 502 the host refused `mail()`.

## Delivery

- **Test with the person's own inbox** first: ship a test copy of the mailer with both destinations set to their address, marked `// TEST ONLY`, and the step to restore the real one.
- **SPF**: look it up (`dig +short TXT domain`). A sending domain with no `v=spf1` record lands in spam or bounces. Copy the pattern the host already uses on the client's other domains, with this server's IP (`dig +short A domain`), e.g. `v=spf1 +a +mx +ip4:<server-ip> include:relay.mailchannels.net ~all`. Only one `v=spf1` record per domain.
- **Where the inbox lives**: `dig +short MX domain`, then look at the panel's E-mail Accounts before advising on any "local mail" setting.
  - Mailboxes on this same server (MX may point to the host's spam-filter gateway): mail is delivered locally, the "use this server to handle my e-mails" setting stays on. A mailbox with 0 B usage has never received anything.
  - MX at an outside provider (Google Workspace, Microsoft 365) while the panel still lists the domain as local: the server keeps the mail in a mailbox nobody opens. Switch local handling off for that domain (the person does it, with your click path).
- **Mail logs**: the panel's e-mail delivery or SMTP logs ("In ⇄ Out" per account in DirectAdmin) show whether a message arrived or bounced.
- **DNS owner**: `dig +short NS domain` shows who runs DNS. If it is a registrar or an IT company, write the exact record and a short message for them.
- DKIM ("Enable DKIM" in the panel) improves trust for mail sent to outside providers.

## Designing a form for a real purpose

A form is only useful if each submission tells the team what to do next. Name the cause in the heading, offer the real ways to help as choices (join, donate, sponsor, suggest a recipient), reveal follow-up fields only for the chosen path, sort the email subject by choice, and add a required consent line plus an optional marketing opt-in. Never ask for children's personal details.
