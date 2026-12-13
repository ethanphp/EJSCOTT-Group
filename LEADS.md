# Leads and follow-up

How enquiries are captured, chased and turned into customers. Invoices and payments
are in `PAYMENTS.md`.

> **Paused for now** (`paused` in `lib/site.ts`): phone alerts, the daily jobs
> (8am summary and offer reminders, 3pm nudge) and the review and referral emails.
> Set a switch to `false` and redeploy to turn it back on. While paused, the cron
> routes return `{ paused: true }`, the lead page shows those emails as paused (no
> "Send now" either), and you still get the usual lead email for every enquiry. The
> privacy policy and the form's small print say we only reply, with no follow-ups, so
> update both before turning the follow-up emails back on.

## What happens to a lead

1. **It arrives** from the contact form, the referral form, the free website check
   (`/website-check`, also on `/switch`), or you add it by hand in `/admin/leads`
   (phone, WhatsApp, in person, and past clients).
2. **It's saved** in Upstash before anything else, with where the visitor came
   from (Google search, Instagram, a utm-tagged link) and the first page they opened.
3. **You hear about it**: the usual email, plus a Telegram message on your phone
   with buttons to open the lead or WhatsApp them.
4. **They hear back**: the confirmation email, with a Book a call button once
   `BOOK_CALL_URL` is set. The thank-you screen shows the same button.
5. **You move it along** at `/admin/leads/<id>`: New → Replied → Quoted → Won/Lost,
   with notes and a follow-up date. "Make them a customer" adds them to Stripe and
   opens a deposit invoice for the plan they asked about (no invoice if they booked
   during the £0 deposit offer).
6. **The daily jobs chase it** (see below).

## Daily jobs (Vercel Cron, `vercel.json`)

| When (UK, winter) | Route | What it does |
|---|---|---|
| Every day, about 8am | `/api/cron/daily` | Sends any follow-up emails that are due, then emails and Telegrams you a summary: leads waiting for a reply, follow-ups due, emails sent |
| Weekdays, about 3pm | `/api/cron/reply-check` | Telegram (or email) nudge if any lead is still marked New, to keep the same-day reply promise |

Vercel runs these in UTC, so they're an hour later in summer. On the Hobby plan they
can fire any time within the hour.

**Automatic emails**, each sent at most once per lead, only to an email address the
person gave, and never after they've opted out:

| Email | Who gets it | When |
|---|---|---|
| Offer reminder (live by New Year) | Enquired during the offer, still New/Replied/Quoted, asked about a website plan | The day before `offer.liveBy` |
| Offer reminder (last day) | Same | The day before the offer ends |
| Review request | Won, with a live date | 14 days after going live |
| Referral ask | Won, review request sent | 60 days after going live, and 30+ days after the review request |

You can also send any of them by hand from the lead's page. Every one has a one-click
opt-out (`/optout`, plus the List-Unsubscribe header Gmail and Outlook use).

Leads saved before this was added have no separate email field, so they get no
automatic emails unless you add their email on the lead page.

## Setup

Set these in Vercel → Project → Settings → Environment Variables (Production), then
redeploy.

| Name | What it's for | How to get it |
|---|---|---|
| `CRON_SECRET` | Lets only Vercel run the daily jobs | Any random string, 16+ characters (`openssl rand -hex 24`). Vercel sends it automatically |
| `TELEGRAM_BOT_TOKEN` | Phone alerts | In Telegram, message @BotFather, send `/newbot`, copy the token |
| `TELEGRAM_CHAT_ID` | Where alerts go | Send your new bot any message, open `https://api.telegram.org/bot<token>/getUpdates`, copy `"chat":{"id":...}` |
| `PAGESPEED_API_KEY` | The website check (without it Google allows only a few a day) | Google Cloud console → enable PageSpeed Insights API → Credentials → Create API key. Free |

And in `lib/site.ts`:

| Constant | What it's for |
|---|---|
| `BOOK_CALL_URL` | A free Cal.com link for a 15-minute call. Shown after the form and in emails |
| `GOOGLE_REVIEW_LINK` | Google Business Profile → Ask for reviews → copy the link. Used by the review request email |
| `GOOGLE_REVIEWS_URL` | Your public reviews page, once there are reviews to show (existing) |

Already set: `SMTP_*` (email), `KV_REST_API_*` (Upstash), `SESSION_SECRET` (also signs
the opt-out links).

## Knowing where leads come from

Tag every link you post so leads from it show up by name in "Where leads come from":

```
https://www.ejscott.co.uk/?utm_source=instagram&utm_medium=story&utm_campaign=festive-sale
https://www.ejscott.co.uk/?utm_source=facebook&utm_medium=post&utm_campaign=festive-sale
https://www.ejscott.co.uk/?utm_source=gbp&utm_medium=post        (Google Business Profile)
```

Without tags, the site still recognises Google, Bing, Facebook, Instagram, LinkedIn
and the other big sites from the referrer.

## Finding prospects

`npm run prospects -- --help` explains the prospect finder
(`scripts/find-prospects.mjs`). It searches Google Maps for each trade in each town in
`lib/towns.ts` and writes `reports/prospects/prospects.csv` (git-ignored), best first:
no website, then a Facebook page only, then DIY builder sites and sites with no
padlock. It needs `GOOGLE_PLACES_API_KEY` in `.env.local`, and Google charges per
search after the free monthly allowance, so start small:

```
npm run prospects -- --dry-run --town hitchin
npm run prospects -- --town hitchin,stevenage --trade barber,electrician
```

**Before contacting anyone (PECR):** phone, visit or post are fine (check the TPS/CTPS
register before cold calls). Only email limited companies and LLPs, say who you are
and offer an opt-out. Sole traders and partnerships count as individuals, so don't
cold email them.

## Files

| Path | What |
|---|---|
| `lib/store.ts` | Leads, statuses, counts, rate limits and cache in Upstash |
| `lib/attribution.ts`, `components/AttributionCapture.tsx` | Where the visitor came from |
| `lib/notify.ts` | Telegram alerts |
| `lib/lead-emails.ts`, `app/optout/`, `app/api/optout/` | Automatic emails and opting out |
| `lib/cron.ts`, `app/api/cron/` | The daily jobs |
| `app/admin/leads/` | Pipeline, lead pages and their actions |
| `lib/website-check.ts`, `lib/website-check-email.ts`, `components/WebsiteCheck.tsx`, `app/api/website-check/`, `app/website-check/` | The free website check |
| `scripts/find-prospects.mjs` | The prospect finder |
