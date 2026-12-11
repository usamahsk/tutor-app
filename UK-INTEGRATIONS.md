# UK Integrations — Payments, Live Links, Email, Costs

Confirmed against Stripe UK pricing (Dec 2026) and Resend pricing.

---

## 1. Stripe UK

### Fees (confirmed)

| Item | Price |
|---|---|
| Standard UK cards | **1.5% + £0.20** |
| EU cards | 2.5% + £0.20 |
| Bacs Direct Debit | **1%**, min £0.20, **max £4.00** |
| Klarna | 5.99% + £0.30 |
| Stripe Billing (subscriptions) | 0.7% of subscription volume |
| Stripe Invoicing | 0.4% per paid invoice |
| Stripe Tax | 0.5% per transaction |
| Managed Payments (Merchant of Record) | 3.5% per transaction |
| Setup / monthly fee | £0 |
| Refunds | processing fee not returned |
| Chargeback | £15 |
| Instant payout | 1.5% (optional) |

Plus **20% VAT on Stripe's fee**. VAT is invoiced by Stripe monthly, separate from payouts.

### Effective cost

| Ticket | Fee | With VAT | Effective |
|---|---|---|---|
| £30 | £0.65 | £0.78 | 2.6% |
| £100 | £1.70 | £2.04 | 2.0% |
| £300 | £4.70 | £5.64 | 1.9% |
| £600 | £9.20 | £11.04 | 1.8% |

### What the UK client needs

- Stripe account in the **UK**, currency **GBP**, UK bank account.
- Sole trader or limited company; Companies House details and director verification.
- Identity verification (Stripe requires this; UK directors may also need Companies House ID verification).
- A published refund/cancellation policy and business contact details on the site.
- VAT: only charge 20% if registered (threshold £90,000 turnover). Consumer prices should be
  VAT-inclusive. If registered, either calculate VAT yourself or use Stripe Tax (0.5%).
- SCA/3D Secure is handled by Stripe Checkout.
- Standard payouts arrive on a rolling schedule (typically 7 days for new UK accounts).

### Recommendation for this client

Start with **Stripe Checkout, one-time payments** for 3/6-month packages:

- Lowest integration effort, card data never touches the app.
- No Stripe Billing fee (0.7%) unless you use subscriptions.
- Refunds and receipts handled in the Stripe Dashboard.

If they later sell monthly recurring packages, use **Stripe Billing** or **Bacs Direct Debit**
(1% capped at £4, much cheaper than cards on £300+).

Avoid Stripe Managed Payments / Paddle unless they sell internationally and want VAT handled
for them — 3.5–5% is a large cut.

---

## 2. Live class links — Teams for 1:1, YouTube for groups

### The important correction

**Students never use YouTube Studio.** Studio is the broadcaster dashboard. The tutor goes
live there and copies the **watch link**; the app stores and shows that link.

```
Tutor: YouTube Studio → Go Live → Share → Copy watch link
App:   stores https://youtube.com/live/… or https://youtu.be/…
Student: clicks "Join live class" → opens the watch link
```

### Data model

```
sessions
  id
  cohort_id
  start_at
  duration_min
  live_provider   'teams' | 'youtube' | 'other'
  join_url        text      -- Teams join link (teacher + student)
  watch_url       text      -- YouTube watch link (teacher + student)
  studio_url      text      -- YouTube Studio (TEACHER ONLY, never sent to students)
  recording_url   text null
```

One row per class. For a cohort that reuses one stream link, copy the same URL into each
class; for unique streams, paste the new URL per class.

### Admin form

- Provider select: **Microsoft Teams (1:1)** / **YouTube Live (group)** / Other.
- URL field with validation and a "Test link" button that opens it.
- Helper text changes per provider:
  - Teams: "Paste the meeting join link. Enable the lobby in Teams."
  - YouTube: "Paste the watch link from YouTube Studio, not the Studio URL."

### Validation

```ts
const isTeams = /^https:\/\/(teams\.microsoft\.com|teams\.live\.com)\//.test(url);
const isYouTube = /^https:\/\/(www\.)?(youtube\.com\/(watch\?v=|live\/)|youtu\.be\/)/.test(url);
const isStudio = /studio\.youtube\.com/.test(url); // reject
```

Store only `https` URLs. Reject `studio.youtube.com`, `localhost`, and anything not on the
allowlist.

### Safer join flow (recommended)

Do not put the raw URL in the page HTML. Use a redirect endpoint:

```
GET /api/classes/:id/join
  → require login
  → require active enrollment in the course
  → allow from 15 min before start to 30 min after end
  → 302 to classes.live_url
```

This stops casual copying of the link from page source, and lets you change the URL without
editing every page.

### UI labels

| Format | Button | Opens |
|---|---|---|
| 1:1 | **Join Teams** | Teams meeting |
| Group | **Join live class** | YouTube watch page |

### Privacy reality check

- **YouTube unlisted** means "anyone with the link", not private. A student can forward it.
  Keep it off public pages, rotate per cohort if needed, and never use it for sensitive content.
- **Teams** links should use a lobby/waiting room and per-class meetings, not a personal
  "Meet now" link.
- The redirect endpoint enforces enrollment for the click, but cannot stop a student sharing
  the destination URL afterwards.

### Optional later

- Microsoft Graph: create Teams meetings automatically — see §2a. Graph itself is free; the
  cost is the M365 licence and the build time.
- YouTube Data API: create scheduled live broadcasts automatically — OAuth + quota, more work.
- Recording: after class, paste the recording URL into `recording_url` or upload it as material.

---

## 2a. Microsoft Graph — charges and setup

### Does it cost money?

**The API is free.** Microsoft Graph has no per-call, per-meeting or monthly fee, and creating
the app registration in Microsoft Entra ID is free. You are not billed by Azure for Graph
requests.

The cost is the **licence on the organiser's account**:

| Item | Cost | Notes |
|---|---|---|
| Graph API calls | **£0** | No metering for this workload |
| Entra ID app registration | **£0** | Standard tenant |
| Microsoft 365 Business Basic (includes Teams) | **£5.40/user/month ex VAT** | UK list price, paid yearly (Dec 2026) |
| Business Basic **without** Teams | £4.20 | Cheaper, but cannot create Teams meetings |
| Teams Essentials (partner/legacy) | ~£3–£4 | May not be orderable everywhere; confirm |
| Student licences | **£0** | Students join as guests via the link |

Only the **teacher/organiser** needs a licence. If the tutor already uses Microsoft 365 with
Teams, the extra monthly cost is **£0**. If they are on a free/personal Teams account, Graph
meeting creation is not available — personal Microsoft accounts are explicitly unsupported for
`POST /me/onlineMeetings`.

### What it costs to build

| Task | Hours |
|---|---|
| App registration, OAuth 2.0 + PKCE, token storage/refresh | 3–5 |
| Create/update/cancel meeting, error + retry handling | 2–3 |
| UI button, fallback to manual paste, tests | 1–2 |
| **Total** | **6–10 h** |

At £45/h that is **£270–£450** of build time, not £2,400. The old £2,400 add-on price assumed
a larger integration (calendar events, invites, multi-user). For a single teacher creating one
meeting per session, 6–10 h is realistic. The licence is the recurring cost.

### Setup

1. **Entra ID → App registrations → New registration.** Redirect URI:
   `https://app.example.co.uk/api/auth/microsoft/callback`.
2. **API permissions → Microsoft Graph → Delegated:** `OnlineMeetings.ReadWrite` and
   `User.Read`. Click **Grant admin consent** (some tenants require an administrator).
3. **OAuth 2.0 authorization code + PKCE.** Store the refresh token encrypted, per teacher.
   Access tokens last about an hour.
4. **Create the meeting:**

```http
POST https://graph.microsoft.com/v1.0/me/onlineMeetings
Content-Type: application/json

{
  "subject": "Y10 Maths — 1:1",
  "startDateTime": "2026-12-15T16:00:00Z",
  "endDateTime": "2026-12-15T17:00:00Z"
}
```

The response contains `joinWebUrl`. Store it as `sessions.join_url`; the join endpoint
redirects to it. The meeting expires 60 days after its start/end time (extended on update),
which is fine for scheduled classes.

### Gotchas

- **Delegated vs application permission.** `/me/onlineMeetings` only works delegated.
  `/users/{id}/onlineMeetings` with application permission needs an application access policy
  configured by a tenant admin — more setup, not worth it for one teacher.
- **Admin consent.** A school or company tenant may block user consent. Test with the teacher's
  actual account before quoting the add-on.
- **No calendar entry.** `POST /me/onlineMeetings` creates a standalone meeting that does not
  appear in Outlook. If they want it on the calendar, use `POST /me/events` with
  `isOnlineMeeting: true` instead.
- **Throttling.** Handle `429` with `Retry-After`; normal tutoring volume is nowhere near the
  limit.
- **Fallback.** Keep the manual "paste join URL" field. If Graph fails, the teacher can still
  run the class.

---

## 2b. The right YouTube URL

There are two different links, and they must never be mixed up:

| Link | Format | Who gets it |
|---|---|---|
| **Studio** (broadcast console) | `https://studio.youtube.com/video/VIDEO_ID/livestreaming` | **Teacher only** |
| **Watch** (public page) | `https://www.youtube.com/watch?v=VIDEO_ID` | Students |
| **Short watch** | `https://youtu.be/VIDEO_ID` | Students |
| **Live** (redirects to watch) | `https://www.youtube.com/live/VIDEO_ID` | Students |
| **Channel live** (always current stream) | `https://www.youtube.com/@handle/live` | Optional |

How to get it: go live in YouTube Studio → open the stream → **Share** → copy the
`youtu.be/...` link, or copy the URL from the watch page. Do **not** copy the browser URL while
you are in Studio.

Validation:

```ts
const YT_ID = /^[A-Za-z0-9_-]{11}$/;

function parseYouTube(url: string) {
  if (/^https:\/\/studio\.youtube\.com\//.test(url)) return { ok: false, reason: 'studio' };
  const u = new URL(url);
  if (u.hostname === 'youtu.be') {
    const id = u.pathname.slice(1);
    return YT_ID.test(id) ? { ok: true, id } : { ok: false };
  }
  if (/(^|\.)youtube\.com$/.test(u.hostname)) {
    const id = u.searchParams.get('v') ?? u.pathname.match(/^\/live\/([^/]+)/)?.[1];
    return id && YT_ID.test(id) ? { ok: true, id } : { ok: false };
  }
  return { ok: false };
}
```

Store only `https` URLs. Reject `studio.youtube.com`, `localhost`, and anything not on the
allowlist.

**Unlisted is not private.** Anyone with the watch link can open and forward it. That is
acceptable for a group class with no sensitive content, but rotate the stream link per term or
cohort if leakage becomes a problem. There is no way to make a YouTube live stream
enrollment-only; if that is a hard requirement, use Teams for group classes too.

---

## 3. Email service

### Recommendation: Resend

| Plan | Price | Included |
|---|---|---|
| Free | £0 | 3,000 emails/mo, **100/day**, 3 domains |
| Pro | $20 (~£16) | 50,000/mo, no daily limit, 10 domains |
| Pro | $35 (~£28) | 100,000/mo |
| Scale | $90+ | 100k+ with dedicated IP options |

Why Resend for this build:

- React Email templates — same components as the app.
- Simple API, good deliverability, webhooks for bounces.
- Multi-region sending (EU/UK option) and GDPR compliance.
- SOC 2 Type II.
- Free plan covers the first ~200 students at ~12 emails each.

### Alternatives

| Provider | Free | Paid | Notes |
|---|---|---|---|
| **Postmark** | trial | ~$15/mo 10k | Best transactional deliverability; simple |
| **Brevo** | 300/day | ~€25/mo 20k | EU-based, GDPR-friendly, marketing + transactional |
| **MailerSend** | 3k/mo | ~$28/mo 50k | EU option, good API |
| **Amazon SES** | limited | $0.10 per 1,000 | Cheapest at scale; more setup and reputation work |
| **SendGrid** | 100/day | ~$20/mo 50k | Mature, heavier UI |
| **Mailgun** | 100/day | ~$35/mo 50k | API-first |

**Choose:** Resend for speed and DX. Switch to Postmark or Brevo if the client insists on
EU/UK data residency and a familiar support model. Use SES only above ~100k emails/month.

### Emails the app will send

- Verify email, password reset (critical)
- Purchase receipt / enrollment confirmation
- Class reminder 24 h and 1 h before
- New material uploaded
- Refund/cancellation confirmation
- Optional weekly digest

Budget roughly **12 emails per student per month** (a 3-month package with 4 classes/month
and two reminders each, plus receipts and materials).

### Setup checklist

- Send from `notifications@mail.their-domain.co.uk` (subdomain isolates reputation).
- SPF, DKIM, DMARC records; start with `p=none`, move to `p=quarantine`.
- Plain-text fallback and unsubscribe link on non-transactional mail.
- Bounce/complaint webhooks update the user record.

---

## 4. Monthly cost by student count

Assumptions: ~12 emails/student/month, Vercel Pro, Neon Postgres, Cloudflare R2, one admin,
UK region. Excludes Stripe percentage fees (those scale with revenue) and your care-plan fee.

| Students | Emails/mo | Vercel | Database | Email | Storage | Monitor | **Total/mo** |
|---|---|---|---|---|---|---|---|
| 50 | 600 | £16 | £0 | £0 | £0 | £0 | **£17** |
| 100 | 1,200 | £16 | £0 | £0 | £0 | £0 | **£17** |
| 200 | 2,400 | £16 | £0 | £0 | £0 | £0 | **£17** |
| 500 | 6,000 | £16 | £15 | £16 | £1 | £0 | **£48** |
| 1,000 | 12,000 | £16 | £15 | £16 | £2 | £0–10 | **£49–59** |
| 2,500 | 30,000 | £26 | £55 | £16 | £5 | £10 | **£112** |

Add £1/month for the domain. Per student: 34p at 50, 17p at 100, 10p at 500, 5–6p at 1,000.

### Why the steps happen

- **200 → 500**: Resend free allows 100/day; 500 students × 12 emails ÷ 30 days ≈ 200/day,
  so Pro is required. Neon also moves to a paid plan for always-on compute.
- **1,000 → 2,500**: Neon Scale for storage/compute; Vercel bandwidth overage; Sentry paid.

### If the client prefers a fixed bill

VPS (London) + Postgres on the same box: **£8–17/month**, but you own patching, backups and
uptime. At 1,000+ students the serverless total (~£50) is usually cheaper than your ops time.

### Stripe fees are separate

At £100 average revenue per student per month, Stripe costs about **£2.04/student/month**
(2.0%). At £300 packages, **£5.64 per purchase**. This is deducted from payouts; it is not a
fixed monthly charge.

---

## 5. Extra hours for UK specifics

| Task | Hours |
|---|---|
| Stripe UK setup, Checkout, webhooks, receipts | 16–28 (already in estimate) |
| Teams/YouTube provider model, validation, join redirect | 6–10 |
| Email templates, domain auth, reminder cron | 10–20 (already in estimate) |
| UK legal pages (terms, privacy, cookies, refund policy) | 6–10 |
| VAT-aware pricing / Stripe Tax (only if registered) | 4–8 |

Add **10–15 hours** to the earlier estimate for the UK/live-link specifics if not already
counted.

---

## 6. Decisions needed from the client

1. **Prepaid packages or monthly recurring?** Prepaid = Checkout only; recurring = Billing
   (+0.7%) or Bacs Direct Debit (1%, capped £4).
2. **Stripe account owner**: the client's UK company, not yours.
3. **VAT registered?** If yes, use Stripe Tax and show VAT-inclusive prices.
4. **YouTube links**: one reusable link per cohort, or a new link per class?
5. **Recordings**: publish after class or not?
6. **Email sender domain**: `mail.their-domain.co.uk` or the root domain?
7. **Refund/cancellation policy**: who writes it, and what happens to missed classes?
