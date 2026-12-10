# TutorFlow — Modular Quote (UK, 2026)

Four cumulative tiers, so the tutor only pays for what they will actually use.
Prices in **GBP, excluding VAT**. Right-hand column is the **acquaintance rate** (25% off).

All tiers are the same codebase — upgrading later means paying the difference, not a rebuild.

> **Client in India paying INR?** See **[QUOTE-IN.md](QUOTE-IN.md)** — the same tiers priced
> for the Indian market.

---

## 1. The four tiers

| # | Tier | What the tutor gets | Normal | Acquaintance | Delivery |
|---|---|---|---|---|---|
| 1 | **Website** | Professional public site: home, about, subjects/levels, prices, testimonials, FAQ, contact. Mobile, SEO basics, HTTPS, domain connected. | £1,200 | **£900** | 3 days |
| 2 | **+ Registrations** | Student sign-up/login, tutor login, **student list**, and a place to paste the **Teams join link** so the student sees it after signing in. | £2,400 | **£1,800** | 5–7 days |
| 3 | **+ Notes & articles** | Tutor publishes notes/articles and attaches PDFs, slides or worksheets. Students see them on their dashboard and download privately. | £3,200 | **£2,400** | 7–9 days |
| 4 | **+ Whiteboard** | Per-lesson drawing board: pen, eraser, colours, sizes, clear, save as PNG. Works with mouse and touch. | £3,800 | **£2,850** | 9–11 days |

**Upgrade price = the difference.** Tier 2 → Tier 4 later is £1,050 (friend rate), not a new £2,850.

### Build your own combination

The modules also work as a menu. Add them up, or take a bundle:

| Combination | Normal | Acquaintance |
|---|---|---|
| Website only | £1,200 | £900 |
| Website + registrations | £2,400 | £1,800 |
| Website + registrations + whiteboard *(no notes)* | £3,000 | £2,250 |
| Website + registrations + notes | £3,200 | £2,400 |
| Website + registrations + notes + whiteboard | £3,800 | £2,850 |
| **All of the above + calendar `.ics` + demo layer + handover** | **£4,500** | **£3,400** |

The last row is **the build that is live now**. It is worth more than Tier 4 because it also
includes session scheduling, the students page, calendar invites, the guided demo, teacher
provisioning and deployment configs. Quote it as one bundle, not as itemised features.

---

## 2. The exact model you described

> Student registers → tutor sees them in a list → tutor creates the meeting in Teams →
> tutor shares the link → student joins.

That is **Tier 2**. It works like this:

```
Student                    Website                      Tutor
   │                          │                           │
   ├─ Register (name/email) ─▶│                           │
   │                          ├─ appears in Student list ─▶│
   │                          │                           ├─ creates meeting in Teams
   │                          │◀─ pastes Teams link ──────┤ (their normal way)
   ├─ signs in ──────────────▶│                           │
   └─ sees "Join Teams" ──────┘                           │
```

What Tier 2 includes:

- Public registration always creates a **student** — nobody can register as a teacher
- Tutor dashboard: every student, email, registration date, enrolled subject, Teams link status
- Paste a Teams link per student or per lesson; the student sees it on their dashboard
- Private area: only the tutor and that student can see the link
- No automatic meeting creation, no calendar sync, no payments, no email sending

That last line is important: **Tier 2 does not create Teams meetings.** The tutor keeps
using Teams exactly as they do now; the site is the register and the link board.

---

## 3. What each tier adds

### Tier 1 — Website (£900 acquaintance)

- Home page with a clear "Book a lesson" action
- About the tutor, subjects and levels, session prices, packs, testimonials
- FAQ and contact (form → email, plus a WhatsApp button)
- Mobile/tablet layout, fast loading, SEO basics, HTTPS
- Domain connected and deployed
- Enquiries go to the tutor's inbox; no accounts, no logins

Best if the tutor only needs a credible web presence and takes bookings by email/WhatsApp.

### Tier 2 — + Registrations (£1,800 acquaintance)

Everything in Tier 1, plus:

- Student registration and login (hashed passwords, secure session)
- Tutor login and dashboard
- **Student list** with search
- Teams link field per student/lesson, visible only to that student
- Student dashboard: "Your tutor", "Join Teams", lesson history
- Tutor can also add a student manually by email

This is the minimum for the model you described.

### Tier 3 — + Notes & articles (£2,400 acquaintance)

Everything in Tier 2, plus:

- Note/article editor per lesson or per student
- One attachment per note: PDF, slides, worksheet (up to 15 MB)
- **Private downloads** — files are not in a public folder; access is checked on every request
- Note download as `.txt`
- Student dashboard shows materials with a download button
- Tutor sees a note count per student/lesson

This is the tier most tutors actually need: it replaces emailing worksheets one by one.

### Tier 4 — + Whiteboard (£2,850 acquaintance)

Everything in Tier 3, plus:

- Per-lesson whiteboard page with pen, eraser, colour and size controls
- Clear and **save as PNG**
- Mouse and touch support (laptop, tablet, phone)
- Tutor can enable/disable the board per lesson

Honest scope: this is a **local** board, not real-time collaboration. For live drawing during
a Teams lesson, the Teams whiteboard is better. This tier is for quick diagrams the tutor
wants to keep or send afterwards.

---

## 4. What is not included (quote separately)

| Not included | Why | Add-on price |
|---|---|---|
| Payments / card checkout | Enrollment is free until added | £1,800 |
| Email confirmations & reminders | Manual for now | £700 |
| WhatsApp reminders | Needs Business API + per-message cost | £1,200 + usage |
| Automatic Teams meeting creation | Needs Microsoft Graph + M365 licence | £2,400 + licence |
| Session calendar with `.ics` invites | Links are pasted manually in Tier 2 | £450 |
| Progress reports / attendance | PDF reports | £1,400 |
| Parent/guardian accounts | Extra role and access rules | £1,600 |
| Second tutor seat | Scope change (single-teacher build) | £1,200 + £15/mo |
| Logo/branding/copywriting | Content supplied by the client | £900 |
| Migration from Excel/WhatsApp | Depends on data quality | £600–£1,500 |

---

## 5. Monthly running cost

| Item | Cost |
|---|---|
| UK VPS (London), domain, HTTPS, backups | **£6–16/month** |
| Care plan (optional) — hosting, updates, backups, 30 min edits | **£49/month** (normal £59) |
| Payment processing (only if Stripe added) | 1.5% + 20p per transaction |
| Microsoft 365 (only if Graph add-on added) | ~£5.40/user/month |

The site can run without a care plan; the client then owns the server and the backups.

---

## 6. Terms (keep these in the written quote)

- **One teacher only.** A second tutor is a scope change.
- **50% deposit** to start, **50% on handover**.
- **Two revision rounds** included; further rounds at £45/hour (friend rate).
- **30 days of bug fixes** after handover; new features are quoted separately.
- **Client supplies content** (text, photos, logo) and owns the domain.
- **Client owns the data and receives the code** on final payment.
- **Times are UK time**; hosting is in a UK/EU region.
- **No free hosting forever** — infrastructure is £6–16/month, paid by the client or bundled
  into the care plan.
- Prices exclude VAT where applicable.

---

## 7. Copy-paste quote

> **TutorFlow — modular quote**
>
> Pick the level you need; you can upgrade later and only pay the difference.
>
> **1. Website — £900** (normal £1,200)
> Home, about, subjects, prices, testimonials, FAQ, contact. Mobile, HTTPS, domain, deployed.
>
> **2. + Student registrations — £1,800** (normal £2,400)
> Students create accounts; you see them in a student list; you paste the Teams link and they
> see it after signing in. This is the "register → tutor sees list → tutor shares Teams link"
> model.
>
> **3. + Notes & articles — £2,400** (normal £3,200)
> Publish notes and attach PDFs, slides or worksheets. Students download them privately.
>
> **4. + Whiteboard — £2,850** (normal £3,800)
> Per-lesson drawing board with pen, eraser, colours and save-as-PNG. Mouse and touch.
>
> **Included in every tier:** deployment, branding colours/logo, teacher account, one
> 60-minute handover call, 30 days of bug fixes, mobile-tested layout.
>
> **Running cost:** £6–16/month for the server and domain.
> **Optional care plan:** £49/month (normal £59).
>
> **Not included:** payments, email/WhatsApp automation, automatic Teams meeting creation,
> real-time whiteboard, second tutor. These are quoted separately.
>
> **Payment:** 50% to start, 50% on handover. Two revision rounds included.
> You own the domain, the data and the code.

---

## 8. Recommendation

- If the tutor just needs a professional site: **Tier 1**.
- If they want the exact flow you described: **Tier 2** — do not sell them Tier 3/4 features
  they will not use.
- If they share worksheets or past papers (most 1:1 tutors do): **Tier 3** is the sweet spot.
- Add **Tier 4** only if they draw diagrams and want to keep them. Otherwise use the Teams
  whiteboard and save £450.

A sensible opening quote for an acquaintance: **Tier 3 at £2,400**, with Tier 4 as an optional
£450 upgrade. It covers registration, the student list, Teams links and materials — the parts
that save real time every week — without paying for a whiteboard they may never open.
