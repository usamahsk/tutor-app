# TutorFlow v2 — Architecture & Development Estimate

Rewritten scope: new marketing site, Stripe checkout, student portal with enrolled courses,
classes and progress, notifications, account management, and self-service enrollment.

Estimates are for **one senior full-stack developer**, UK/India rates, excluding content
writing, logo design and paid media.

---

## 1. Constraints (the numbers that drive the design)

| Constraint | Assumption |
|---|---|
| Business | One brand, one admin/teacher, UK-facing |
| Students | 50 at launch → 500 in year one → 2,000 ceiling |
| Traffic | < 20 req/s peak; spiky around class start times |
| Courses | 3- and 6-month packages, 1:1 or group |
| Payments | Stripe, one-off package purchases (recurring optional) |
| Live classes | YouTube (group) or Teams (1:1) — links only, no video hosting |
| Notifications | Email + in-app; no SMS at launch |
| Team | 1 developer; must be maintainable by one person |
| Budget | Low fixed monthly cost, pay-as-you-grow |
| Must never happen | Wrong enrollment after payment, leaked student data, lost payment |

These numbers rule out microservices, Kubernetes, and a custom card form. They point to a
**modular monolith** on serverless infrastructure.

---

## 2. Recommended architecture

```
Browser
  │ HTTPS
  ▼
Next.js (App Router, TypeScript) on Vercel
  ├─ Server Components / Route Handlers / Server Actions
  ├─ Auth.js session cookie
  └─ modules/ (modular monolith)
        ├─ auth          accounts, sessions, profile
        ├─ catalog       courses, boards, packages, pricing
        ├─ enrollment    purchase → entitlement → credits
        ├─ billing       Stripe checkout, webhooks, invoices
        ├─ classes       schedule, live links, attendance
        ├─ materials     uploads, signed downloads
        ├─ notifications email + in-app
        └─ admin         courses, students, refunds
  │
  ├──▶ Postgres (Neon) — Prisma/Drizzle, migrations, backups
  ├──▶ Stripe — Checkout, Billing Portal, webhooks
  ├──▶ Resend — transactional email (React Email templates)
  ├──▶ Cloudflare R2 — PDFs/slides, signed URLs
  ├──▶ Vercel Cron / QStash — class reminders, retries
  └──▶ Sentry — errors + performance
```

### Why this stack

| Choice | Reason |
|---|---|
| **Next.js + TypeScript** | One codebase for marketing and portal, server-rendered SEO, standard hiring/maintenance |
| **Postgres (Neon)** | Enrollment, credits and payments are relational; strong constraints, easy backups |
| **Modular monolith** | One deployable, clear boundaries, no distributed-system debugging for a 1-person team |
| **Stripe Checkout** | Card data never touches the app (PCI SAQ A), fastest to build, refunds/portal free |
| **Resend** | Simple API, good deliverability, React Email templates |
| **R2** | S3-compatible, no egress fees, private signed downloads |
| **Vercel** | Zero-ops deploys, previews, cron, edge caching; serverless cost scales with use |

### Module boundaries (SOLID in practice)

```
src/modules/enrollment/
  domain/          Enrollment, CreditLedger, rules (no I/O)
  application/     PurchaseCourse, GrantAccess, ConsumeCredit
  infrastructure/  PrismaEnrollmentRepository, StripePaymentAdapter
  ui/              portal components, server actions
```

Rules that keep it maintainable:

- **Dependency inversion** — use cases depend on interfaces (`PaymentGateway`, `Mailer`,
  `FileStore`, `Clock`), not on Stripe/Resend/R2 SDKs.
- **One owner per table** — only the `billing` module writes `payments`; only `enrollment`
  writes `enrollments`.
- **Price comes from the database**, never from the browser. The checkout session is created
  server-side from a package id.
- **Webhook is the source of truth** for paid status. The success page only shows a pending
  state until the webhook lands.
- **Idempotency table** for Stripe event ids — replays cannot double-enroll.
- **Credits are a ledger**, not a mutable counter: `+12` on purchase, `−1` on attendance.
  The balance is derived, so it is auditable.
- **No business logic in React components** — server actions call application services.

### Data model (core tables)

```
users            id, email, password_hash?, name, role, created_at
sessions         (Auth.js) id, user_id, expires_at
courses          id, title, slug, subject, board, level, format, description, active
packages         id, course_id, duration_months, total_classes, price_pence, stripe_price_id
cohorts          id, package_id, name, capacity, schedule, live_url, start_at, end_at
enrollments      id, user_id, package_id, status, access_start, access_end
credit_ledger    id, enrollment_id, delta, reason, class_id?, created_at
classes          id, cohort_id, start_at, duration_min, live_url, recording_url?
attendance       id, class_id, user_id, attended, marked_at
materials        id, course_id?, class_id?, title, body, file_key, created_at
notifications    id, user_id, type, payload, read_at, created_at
payments         id, user_id, enrollment_id, stripe_session_id, amount, currency, status
webhook_events   id, provider, event_id, processed_at
audit_logs       id, actor_id, action, entity, entity_id, created_at
```

### Purchase flow (trace it end to end)

```
1. Student clicks Buy on a package
2. Server looks up package price in Postgres
3. Server creates Stripe Checkout Session (metadata: user_id, package_id)
4. Student pays on Stripe
5. Stripe → POST /api/webhooks/stripe (signed)
6. Verify signature, insert event id (idempotent), mark payment paid
7. Create enrollment + credit ledger entry (+total_classes)
8. Send receipt email; portal shows the course
9. Reminder cron emails the class link 24 h and 1 h before
```

### Failure behaviour

| Failure | Behaviour |
|---|---|
| Stripe webhook delayed | Student sees "payment processing"; retry is automatic |
| Duplicate webhook | Idempotency table ignores the replay |
| Email provider down | Job retries; in-app notification still shows |
| Database down | 503 page, no partial writes (transactions) |
| File link shared | Signed URL expires; access re-checked on refresh |
| Refund | Stripe webhook revokes access according to policy |

### Observability

Sentry (errors + traces), Vercel logs, Neon metrics, Stripe dashboard, uptime monitor on
`/api/health`. Every webhook and cron writes a structured log line with an id.

### ADRs to record

1. Modular monolith over microservices — team of one, pre-scale.
2. Stripe Checkout over custom card form — PCI scope and speed.
3. Postgres over DynamoDB — relational enrollment/credits.
4. Vercel + Neon over Lambda + Aurora — fixed cost and ops burden.
5. Email-first notifications — SMS/WhatsApp deferred.

---

## 3. Development hours

Assumes the existing design language is reused, content is supplied, and there is one admin.

| # | Module | MVP (h) | Production-ready (h) | Notes |
|---|---|---|---|---|
| 1 | Discovery, IA, content model, wireframes | 6 | 12 | Sitemap, course/package model |
| 2 | Design system + responsive components | 8 | 14 | Reuse palette, build UI kit |
| 3 | Marketing site (home, courses, course detail, about, FAQ, legal, contact) | 16 | 28 | SEO, metadata, OG images |
| 4 | Auth & accounts (register, login, verify, reset, profile, delete) | 12 | 24 | Auth.js or Clerk |
| 5 | Catalogue & packages (boards, filters, 3/6 months, 1:1/group) | 14 | 24 | Server-side pricing |
| 6 | Stripe checkout, webhooks, entitlements, receipts | 16 | 28 | Idempotency, refunds |
| 7 | Student portal (dashboard, courses, classes, progress, materials) | 24 | 36 | Credits + next class |
| 8 | Classes, live links, attendance/credits | 14 | 24 | YouTube/Teams links |
| 9 | Materials/uploads (R2, signed URLs, preview) | 8 | 14 | PDF/slides |
| 10 | Notifications (email + in-app, reminders) | 10 | 20 | Resend + cron |
| 11 | Admin (courses, classes, students, enrollments, refunds) | 22 | 40 | The hidden cost |
| 12 | Architecture, DB, CI, tests, security, accessibility | 20 | 40 | Unit + e2e + webhook tests |
| 13 | Deployment, monitoring, backups, docs, handover | 10 | 18 | Runbook + training |
| | **Total** | **180** | **322** | |
| | **+15% contingency** | **207** | **370** | For fixed-price work |

### Calendar time

| | Hours | Solo, 40 h/week |
|---|---|---|
| MVP | 180 | ~4.5 weeks |
| MVP + contingency | 207 | ~5–6 weeks |
| Production-ready | 322 | ~8 weeks |
| Production + contingency | 370 | ~9–10 weeks |

### Price at common rates

| Rate | MVP (180 h) | Production (322 h) |
|---|---|---|
| £35/h | £6,300 | £11,270 |
| £45/h | £8,100 | £14,490 |
| £60/h | £10,800 | £19,320 |
| ₹1,200/h | ₹2,16,000 | ₹3,86,400 |
| ₹1,800/h | ₹3,24,000 | ₹5,79,600 |

> **Reality check:** the earlier £5,600 / ₹1,30,000 quote was ~100–125 hours. This scope is
> **180+ hours**. Either the price rises to £8,000–£9,000 (₹3L+) or the scope is phased down.
> See **[QUOTE-V2.md](QUOTE-V2.md)** for the arithmetic and three fixed-price options
> (£5,600 phased, £7,000 MVP, £12,600 production).

---

## 4. Monthly running cost

### Option A — Vercel + Neon (recommended)

| Service | 0–50 students | 50–500 | 500–2,000 |
|---|---|---|---|
| Vercel Pro | £16 | £16 | £16 + £10 bandwidth |
| Neon Postgres | £0 (free 0.5 GB) | £15 (Launch) | £45–55 (Scale) |
| Resend email | £0 (3k/mo) | £16 (50k) | £16 |
| Cloudflare R2 | £0 (10 GB) | £2 | £5 |
| Upstash (rate limit/queue) | £0 | £0–5 | £5 |
| Sentry | £0 | £0 | £10 |
| Domain | £1 | £1 | £1 |
| **Total** | **£17/mo** | **£50–55/mo** | **£100–110/mo** |

Plus Stripe fees per transaction. Vercel Hobby is £0 but is for non-commercial use; a
business site should use Pro.

### Option B — AWS Lambda + API Gateway + Aurora Serverless

| Service | Cost |
|---|---|
| Lambda + API Gateway (low traffic) | £5–15 |
| Aurora Serverless v2 (0.5 ACU minimum) | £35–50 |
| S3 + CloudWatch | £5–10 |
| **Total** | **£50–75/mo minimum** |

Technically fine, but **more expensive and more ops** than Vercel/Neon at this scale. Aurora's
minimum capacity is the killer. Choose it only if the client is already on AWS with credits.

### Option C — Cloudflare Workers + D1 + R2

| Service | Cost |
|---|---|
| Workers Paid | ~£4 |
| D1 (5 GB) | £0–5 |
| R2 | £0–5 |
| **Total** | **£5–15/mo** |

Cheapest, excellent edge performance. Trade-offs: Next.js support is constrained, D1 has
SQLite limits, and the ecosystem is younger. Good for a lean custom build, not the default
for a portal with complex admin.

### Option D — VPS + Docker + Caddy

| Item | Cost |
|---|---|
| VPS 2 vCPU / 4 GB (London) | £6–15 |
| Backups | £2 |
| **Total** | **£8–17/mo** + your patching time (~2 h/mo) |

Cheapest cash cost, highest maintenance. Good if the client wants one fixed bill and you are
willing to own updates.

### Recommendation

- **Speed and low ops:** Vercel + Neon — ~£17/mo at launch.
- **Lowest cash:** VPS — ~£10/mo, but you are the ops team.
- **Avoid for now:** Lambda + Aurora (cost), microservices (complexity).

---

## 5. Payment providers

| Provider | Fee (UK) | Best for | Watch out |
|---|---|---|---|
| **Stripe** | 1.5% + 20p cards; +20% VAT on fee | Default choice: cards, Apple/Google Pay, subscriptions, invoices | Refund fee not returned; chargeback £15 |
| **GoCardless** | ~1% + 20p, capped ~£2 (direct debit) | UK recurring packages, lower fees on high tickets | 3–5 day setup; mandate; not instant |
| **Paddle** | ~5% + 50p | Selling globally; they handle VAT as Merchant of Record | Expensive on low tickets |
| **Lemon Squeezy** | ~5% + 50p | Same as Paddle, simpler UI (now part of Stripe) | Same cost trade-off |
| **Razorpay** | ~2% + GST | Indian business/account, UPI | India-specific compliance |
| **PayPal** | ~2.9% + 30p | Buyer familiarity | Higher fees, chargebacks |

### Effective Stripe cost (cards, incl. VAT on fee)

| Ticket | Fee | Effective |
|---|---|---|
| £30 | £0.78 | 2.6% |
| £100 | £2.04 | 2.0% |
| £300 | £5.64 | 1.9% |
| £600 | £11.04 | 1.8% |

**Recommendation:** Stripe for cards now. Add GoCardless later if the client sells recurring
UK packages and wants to cut fees — at £300/month, GoCardless is ~£2 vs Stripe ~£5.64.
Use Paddle/Lemon Squeezy only if they sell to many countries and want VAT handled for them.

Important: the client pays the fee, not you. It is deducted from the payout.

---

## 6. Security and compliance checklist

- [ ] Stripe webhook signature verified; event ids idempotent
- [ ] Prices and entitlements resolved server-side only
- [ ] Authorization check on every course/class/material request
- [ ] Signed, short-lived download URLs (R2)
- [ ] Zod validation on all input; parameterised queries via ORM
- [ ] Rate limiting on login, register, checkout
- [ ] Secure cookies, HTTPS, CSP, HSTS
- [ ] Password hashing (argon2/bcrypt) or magic links
- [ ] Audit log for admin actions and refunds
- [ ] GDPR: privacy notice, export, delete, retention, UK/EU data region
- [ ] Backups + restore test (Neon PITR or nightly dump)
- [ ] Sentry alerts + uptime monitor
- [ ] Refund/cancellation policy written before launch

---

## 7. What to cut for v1 (and save hours)

| Cut | Saving |
|---|---|
| In-app notifications (email only) | 10 h |
| Coupons/discount codes | 6 h |
| Self-service account deletion (manual for now) | 6 h |
| Admin refund UI (use Stripe dashboard) | 8 h |
| Group waitlists/capacity automation | 8 h |
| 6-month packages (launch with 3-month) | 4 h |
| Multi-currency | 8 h |
| **Total** | **50 h** |

A 130-hour v1 is possible: marketing, auth, catalogue, Stripe, portal, classes, materials,
basic admin, email. Add the rest after the first 20 paying students.

---

## 8. Questions to confirm before quoting

1. **Brand name and logo** (no teacher name).
2. **Boards**: exact list (AQA, IGCSE, OCR, Edexcel, WJEC, CIE?).
3. **Packages**: 3 months = 12 classes? 6 months = 24? Prepaid or recurring?
4. **Group size** and whether 1:1 and group have different prices.
5. **Stripe country/currency** and who owns the account.
6. **Notifications**: email only, or email + in-app? SMS/WhatsApp later?
7. **Refund policy** and missed-class rule (credit lost or carried).
8. **Recordings**: are classes recorded and published afterwards?
9. **Data region**: UK/EU only?
10. **Content deadline** and who writes syllabus/timetable/FAQ.
