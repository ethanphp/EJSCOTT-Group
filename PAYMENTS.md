# Invoices and payments

Customers see and pay their invoices at **/account**. You issue invoices at **/admin**.

Stripe holds everything. There's no database: customers and invoices live in
Stripe, so the Stripe dashboard and this site always show the same thing, and
anything made in the Stripe dashboard shows up here too.

## How it works

**Customers (`/account`)**
1. They enter their email. If it matches a Stripe customer, they're emailed a
   login link (sent from the Krystal mailbox, like the contact form). No password.
2. The link works once and runs out after 20 minutes. They press "Log in" on
   the page it opens (a button rather than an automatic login, so email virus
   scanners that open links can't use it up first).
3. They see what's due and what's paid. "Pay now" opens Stripe's own secure
   payment page for that invoice (card, Apple Pay, Google Pay, and anything
   else switched on in Stripe). Paid invoices have a PDF receipt.
4. They stay logged in for 30 days on that device.

The login form gives the same answer whether or not the email is a customer, so
it can't be used to find out who your clients are. A new link can be sent at
most once a minute per customer.

**You (`/admin`)**, password from `ADMIN_PASSWORD`, logged in for 12 hours:
- **Invoices:** everything in Stripe, filter by due / drafts / paid / cancelled,
  with totals waiting to be paid and overdue.
- **Customers:** list and add customers. The email is what they log in with.
- **New invoice:** pick a customer, add lines (description, £ price, quantity),
  days to pay, an optional note. Save as a draft, or send it straight away.
  Sending finalises it in Stripe and Stripe emails the customer a pay link.
- **Each invoice:** send a draft, delete a draft, email it again, mark as paid
  (when they paid by bank transfer or cash), or cancel it.

## Environment variables

Set these in Vercel (Project → Settings → Environment Variables) and in a
`.env.local` file for local development. `.env*` files are git-ignored.

| Name | What it is |
|---|---|
| `STRIPE_SECRET_KEY` | Stripe → Developers → API keys. Use `sk_test_...` until you're happy, then `sk_live_...` |
| `SESSION_SECRET` | Random string, 32+ characters, signs the login cookies. Make one with `openssl rand -base64 32` |
| `ADMIN_PASSWORD` | Your admin password, 12+ characters. Make it long; it's the only thing guarding /admin |
| `APP_URL` | Optional. The site address used in login emails. Defaults to `https://www.ejscott.co.uk`. Set to `http://localhost:3000` locally |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | The Krystal mailbox the site sends email from (see `lib/mailer.ts`). Shared with the contact form |

Changing `SESSION_SECRET` logs everyone out. Changing `ADMIN_PASSWORD` doesn't
end admin sessions already open (they expire within 12 hours); change
`SESSION_SECRET` too if you need to kick everyone out now.

## Stripe settings to check

- **Settings → Business → Branding:** logo, green `#5ee392` / ink `#0e1210`, so
  the payment page and invoice emails look like EJSCOTT Group.
- **Settings → Billing → Invoices:** default payment methods for invoices, the
  footer (company number 17589616 and registered office), and invoice numbering.
- **Settings → Customer emails:** "Email finalised invoices to customers" and
  "Successful payments" receipts.
- Stripe doesn't send customer emails in test mode. Test by opening the
  "Customer's payment page" link on the admin invoice page and paying with card
  `4242 4242 4242 4242`.

Login emails only reach customers once the `SMTP_*` variables are set (see open
item 5 in `BRANDING.md`).

## Files

| Path | What |
|---|---|
| `lib/stripe.ts` | Stripe client and money/date/status helpers |
| `lib/auth.ts` | Signed cookies, customer and admin sessions |
| `lib/portal-email.ts` | The login link email |
| `app/account/` | Customer login, verify and invoices pages, and their actions |
| `app/admin/` | Admin login, invoices, customers, new invoice, invoice detail, and their actions |
| `components/portal/` | Shared sticker-style UI for both areas |

Every page and action checks the session itself (`requireCustomer` /
`requireAdmin`), and customers only ever see invoices for their own Stripe
customer records.
