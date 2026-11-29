# Donations and payments

For charities and small businesses taking money through their site. The money is real and the trust is fragile: every button does exactly what it says.

## The giving block
- **Show only real ways to give**, each one tap away: bank transfer (EFT), card or instant EFT through a payment page (Yoco, PayFast, Stripe Payment Link), PayPal.
- **Bank details as a definition list** with a Copy button beside the account number and branch code. Copy the digits without spaces, show them with spaces. Announce "copied" to screen readers, and show a visible message if copying fails.
- **The reference** donors must use (for example "your full name") sits with the bank details, not in a footnote.
- **Amount buttons only if the payment page accepts the amount.** If it cannot (most fixed links cannot), show the three ways to give instead of fake presets.
- **Honest wording.** No "every cent reaches people in need" (it implies no costs). No "your gift goes to this project" unless gifts can actually be earmarked; say "gifts support all of our work, including this".
- **A thank-you page** (`/donate/thank-you/`, not indexed) for payment providers to return donors to: thanks, receipt comes by email, who to contact, what to do next.

## PayPal for an organisation
- **Read the account before touching it**: owner name and country (Account owner information), primary currency (Money, banks and cards), linked bank, existing buttons. PayPal does not hold some currencies (for example South African rand): donations arrive in USD or EUR and convert on withdrawal. In South Africa, withdrawals go through FNB.
- **Check where the site's current button points.** A button copied from an older site may belong to a different account; compare it with the account's own button list before keeping it.
- **Identity and stakeholder checks belong to the account holder.** Beneficial owners and directors must match government IDs; these are legal declarations. Never fill them in, never type passwords or one-time codes, never accept credentials in chat. Sign-in happens in the person's own browser tab.
- **The Donate button waits for verification.** Until then, a Payment Link with a customer-set amount works as a stopgap. Name it "Donation to …", turn off shipping address, set the auto-return URL to the thank-you page, and tell the owner the trade-off (pay wording, possibly higher fees, money may be held until verification). Replace it with a Donate button once verified.
- **Test with a small real payment** from another account or card, and confirm the donor lands on the thank-you page. Until then the item stays "unverified, pending your test".

## Card payment pages (Yoco, PayFast and similar)
Link to the organisation's own hosted page; never build a card form on the site. Note on the button that it opens the provider's secure page.
