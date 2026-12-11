# v2 Quote Reconciliation — £5,600 vs 180 Hours

The v2 rewrite (marketing site + Stripe + student portal + notifications) was estimated at
**180 h MVP / 322 h production**. The earlier all-in figure was **£5,600**. Those two numbers
do not meet, and this page shows the arithmetic, then gives three ways to close the gap.

All prices **GBP, excluding VAT**. Friend/acquaintance rate = **£34/h** (25% off £45/h).

---

## 1. The arithmetic

| Basis | Hours covered by £5,600 |
|---|---|
| £45/h standard | **124 h** |
| £34/h friend rate | **165 h** |

And the build needs:

| Scope | Hours | +15% contingency | Friend price | Standard price |
|---|---|---|---|---|
| Cut-down v1 (180 − 50 h) | 130 | — | £4,420 | £5,850 |
| MVP | 180 | 207 | £7,038 → **£7,000** | £9,315 → **£9,300** |
| Production-ready | 322 | 370 | £12,580 → **£12,600** | £16,650 → **£16,700** |

At the friend rate, £5,600 is **42 hours short** of the fixed MVP (207 − 165), i.e. about
**£1,400**. At the standard rate it is **£3,700 short**.

> **One-line summary:** £5,600 still buys a real product — it just buys the *130-hour v1*,
> not the 180-hour MVP and not the production build.

---

## 2. Why the number moved

The old quote was for the Express/EJS demo: landing page, registration, student list, pasted
Teams link, notes, uploads, whiteboard. The v2 brief adds, or replaces with:

| New requirement | Effect |
|---|---|
| Full marketing site (courses, boards, packages, legal, FAQ) | +16–28 h |
| Stripe Checkout, webhooks, entitlements, receipts, refunds | +16–28 h |
| Student portal: enrolled courses, classes taken/left, materials, re-enrol | +24–36 h |
| Group classes + YouTube link workflow | +6–10 h |
| Email notifications + reminders (Resend, cron, templates) | +10–20 h |
| Admin for courses, classes, students, enrollments | +22–40 h |
| Postgres, migrations, tests, CI, deployment, handover | +30–58 h |

That is why 180 h is the honest MVP figure. It is not padding; it is a different product.

---

## 3. Three ways to close the gap

### Option 1 — Keep £5,600 and phase it *(recommended for an acquaintance)*

| | Phase 1 — v1 | Phase 2 — Complete |
|---|---|---|
| **Price (friend)** | **£5,600** | **£7,000** |
| Hours | 130 h + 35 h buffer | 192 h + buffer |
| Timeline | ~4 weeks | ~6 weeks |
| Total | **£12,600** | |

Phase 1 is the 130-hour v1 from the estimate: the full public site, accounts, catalogue,
Stripe checkout, portal, Teams/YouTube links, materials, **email-only** notifications, and
basic admin. It is sellable and usable on day one.

Phase 2 adds everything deferred plus production hardening:

- In-app notifications, coupons, self-service account deletion, admin refund UI
- Group waitlists/capacity, 6-month packages, multi-currency (if wanted)
- The 142 h of production work: tests, accessibility audit, security review, monitoring,
  backups/restore drill, performance tuning, documentation

**Why this works:** the £5,600 already quoted is honoured, the client gets a working product
in a month, and the remaining work is a separate decision made with real usage data.

### Option 2 — Fixed MVP now: £7,000 (standard £9,300)

Full 180-hour scope, 207 h with contingency, **fixed price**, 5–6 weeks. No Phase 2
commitment. Choose this if the client wants the complete MVP and dislikes staged delivery.

This is the £5,600 plus **£1,400** — the exact shortfall at the friend rate. It is the
cleanest "same scope, correct price" conversation.

### Option 3 — Fixed production build: £12,600 (standard £16,700)

Everything in 322 h + 15% contingency, 9–10 weeks. Tests, hardening, accessibility, monitoring,
runbook and handover included. Choose this if the client is commercial, has a launch date,
or is paying from a company account.

---

## 4. What Phase 1 actually contains (the 130 h)

| # | Module | Hours |
|---|---|---|
| 1 | Discovery, IA, content model | 4 |
| 2 | Design system + responsive components | 6 |
| 3 | Marketing site (home, courses, detail, about, FAQ, legal, contact) | 16 |
| 4 | Auth & accounts (register, login, verify, reset, profile) | 10 |
| 5 | Catalogue (AQA/IGCSE, 3-month, 1:1 + group) | 10 |
| 6 | Stripe Checkout, webhooks, entitlements, receipts | 16 |
| 7 | Student portal (dashboard, courses, classes, materials) | 20 |
| 8 | Classes, Teams/YouTube links, attendance | 10 |
| 9 | Materials/uploads (R2, signed URLs) | 8 |
| 10 | Email notifications + reminders | 8 |
| 11 | Admin (courses, classes, students, enrollments) | 8 |
| 12 | Architecture, DB, CI, tests, deployment | 14 |
| | **Total** | **130** |

Deferred to Phase 2: in-app notifications, coupons, self-service deletion, admin refund UI,
waitlists/capacity, 6-month packages, multi-currency, and all production hardening.

### What the client loses in Phase 1

Be explicit — these are the trade-offs that make £5,600 possible:

- Notifications are **email only**; no bell/inbox in the portal.
- Refunds are issued in the **Stripe Dashboard**, not from the app.
- Account deletion is a **support request**, not a button.
- **3-month packages only** at launch; 6-month is added in Phase 2.
- **GBP only**; no multi-currency.
- No discount codes or group waitlists.

None of these block launch for a 50–200 student tutoring business.

---

## 5. Running costs (paid by the client, not you)

| Students | Infrastructure | Email | Stripe (per £100 sale) |
|---|---|---|---|
| 50–200 | £17/mo | £0 | ~£2.04 |
| 500 | £48/mo | included | ~£2.04 |
| 1,000 | £49–59/mo | included | ~£2.04 |

Full breakdown in **[UK-INTEGRATIONS.md](UK-INTEGRATIONS.md)**. Optional care plan:
**£49/mo** friend (£59 normal) — hosting, backups, updates, 30 min of edits.

---

## 6. Payment schedule and terms

| Option | Deposit | Milestone | Final |
|---|---|---|---|
| 1 — Phased | £2,800 | £2,800 on Phase 1 handover | £3,500 + £3,500 across Phase 2 |
| 2 — MVP | £3,500 | — | £3,500 on handover |
| 3 — Production | £5,040 (40%) | £5,040 (40%) at feature-complete | £2,520 (20%) on handover |

- Fixed price includes **two revision rounds** per phase and **30 days of bug fixes**.
- Client supplies copy, logo, course content and the board list.
- Stripe account is opened in the **client's UK company name**; fees are theirs (~2%).
- Client owns the domain, data and code (code transfers on final payment).
- Quote valid **30 days**; the £5,600 credit is honoured only under Option 1.
- Times are UK time; hosting in a UK/EU region.

---

## 7. Copy-paste message

> **v2 quote — how the £5,600 maps to the new scope**
>
> The new site is a bigger build than the demo: full marketing site, Stripe payments, student
> portal with courses and materials, live-class links, email notifications and an admin area.
> That is **180 hours** of work, not the ~124 hours the £5,600 covers.
>
> Three ways forward:
>
> **1. Phase it (recommended) — £5,600 now, £7,000 later.**
> Phase 1 delivers the complete v1 in about 4 weeks: public site, student accounts, Stripe
> checkout, portal, Teams/YouTube links, materials and email notifications. Phase 2 adds
> in-app notifications, coupons, 6-month packages, waitlists and production hardening.
>
> **2. Fixed MVP — £7,000.** The full 180-hour scope in one go, 5–6 weeks.
>
> **3. Fixed production — £12,600.** Everything, tested and hardened, 9–10 weeks.
>
> Running costs are separate: £17–59/month depending on student numbers, plus Stripe's ~2%
> per transaction. You own the domain, the data and the code.

---

## 8. Recommendation

Take **Option 1** if the relationship matters and the client can wait for Phase 2. It keeps
the promised number, ships something real in four weeks, and turns the remaining scope into a
decision based on actual students rather than a bigger invoice now.

Take **Option 2** if the client says "I just want it finished" — it is only £1,400 more and
removes a second round of scheduling.

Do **not** deliver the 180-hour MVP for £5,600. That is a £1,400–£3,700 discount on work that
has a fixed cost, and it sets the precedent that scope can grow without the price moving.
