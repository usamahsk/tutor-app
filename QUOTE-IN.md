# TutorFlow — Modular Quote (India, 2026)

Same four tiers, priced for the **Indian market in INR** — not a currency conversion of the
UK sheet. Indian client budgets and local rates are different, so these are set independently.

Use this sheet when the client is in India and pays in INR. If the client is UK-based and
pays in GBP, use **[QUOTE.md](QUOTE.md)**.

Prices exclude GST (see §7).

---

## 1. The four tiers

| # | Tier | What the tutor gets | Normal | Acquaintance | Delivery |
|---|---|---|---|---|---|
| 1 | **Website** | Home, about, subjects, prices, testimonials, FAQ, contact. Mobile, HTTPS, domain. | ₹30,000 | **₹22,000** | 3 days |
| 2 | **+ Registrations** | Student signup/login, tutor login, **student list**, Teams link field | ₹60,000 | **₹45,000** | 5–7 days |
| 3 | **+ Notes & articles** | Notes, PDF/slide/worksheet attachments, private downloads | ₹80,000 | **₹60,000** | 7–9 days |
| 4 | **+ Whiteboard** | Per-lesson canvas, pen/eraser/colours, save PNG, touch | ₹95,000 | **₹70,000** | 9–11 days |

Cumulative. Upgrading later costs only the difference:

| Upgrade | Normal | Acquaintance |
|---|---|---|
| Tier 1 → 2 | ₹30,000 | ₹23,000 |
| Tier 2 → 3 | ₹20,000 | ₹15,000 |
| Tier 3 → 4 | ₹15,000 | ₹10,000 |
| Tier 2 → 4 (direct) | ₹35,000 | ₹25,000 |

### Build your own combination

| Combination | Normal | Acquaintance |
|---|---|---|
| Website only | ₹30,000 | ₹22,000 |
| Website + registrations | ₹60,000 | ₹45,000 |
| Website + registrations + whiteboard *(no notes)* | ₹75,000 | ₹55,000 |
| Website + registrations + notes | ₹80,000 | ₹60,000 |
| Website + registrations + notes + whiteboard | ₹95,000 | ₹70,000 |
| **All of the above + calendar `.ics` + demo layer + handover** | **₹1,00,000** | **₹75,000** |

The last row is **the build that is live now** — it also includes session scheduling, the
students page, calendar invites, the guided demo, teacher provisioning and deployment configs.
Quote it as one bundle, not as itemised features.

---

## 2. Your described model = Tier 2

> Student registers → tutor sees the list → tutor creates the meeting in Teams →
> tutor pastes the link → student signs in and joins.

```
Student                    Website                      Tutor
   │                          │                           │
   ├─ Register ──────────────▶│                           │
   │                          ├─ Student list ───────────▶│
   │                          │                           ├─ creates meeting in Teams
   │                          │◀─ pastes Teams link ──────┤ (his normal way)
   ├─ signs in ──────────────▶│                           │
   └─ sees "Join Teams" ──────┘                           │
```

Tier 2 does **not** create Teams meetings automatically. The tutor keeps using Teams exactly
as now; the site is the register plus the link board. Automatic meeting creation is a ₹40,000
add-on (Microsoft Graph + M365 licence).

---

## 3. What each tier adds

### Tier 1 — Website (₹22,000 friend)

- Landing page, about the tutor, subjects/levels, prices/packs, testimonials, FAQ
- Contact form → email + WhatsApp button
- Mobile/tablet layout, fast loading, SEO basics, HTTPS
- Domain connected and deployed
- No accounts, no logins

### Tier 2 — + Registrations (₹45,000 friend)

Everything in Tier 1, plus:

- Student registration and login (hashed passwords, secure session)
- Tutor login and dashboard
- **Student list** with search: name, email, registration date, subject, Teams link status
- Teams link per student/lesson, visible only to that student
- Student dashboard with "Join Teams"
- Tutor can add a student manually by email

### Tier 3 — + Notes & articles (₹60,000 friend)

Everything in Tier 2, plus:

- Note/article editor per lesson or student
- One attachment per note: PDF, slides, worksheet (up to 15 MB)
- **Private downloads** — files are not in a public folder; access is checked per request
- Note download as `.txt`
- Student dashboard lists materials with a download button
- Tutor sees a note count per student/lesson

### Tier 4 — + Whiteboard (₹70,000 friend)

Everything in Tier 3, plus:

- Per-lesson whiteboard: pen, eraser, colour, size, clear, save PNG
- Mouse and touch support
- Tutor can enable/disable the board per lesson

Honest scope: this is a **local** board, not real-time collaboration. For live drawing during
a Teams lesson, the Teams whiteboard is better.

---

## 4. Add-ons (INR)

| Add-on | Normal | Acquaintance |
|---|---|---|
| Session calendar + `.ics` invites | ₹8,000 | ₹6,000 |
| Email confirmations & reminders | ₹12,000 | ₹9,000 |
| Razorpay / UPI payments + receipts | ₹30,000 | ₹22,000 |
| WhatsApp reminders | ₹20,000 + usage | ₹15,000 + usage |
| Auto-create Teams meetings (Graph API) | ₹40,000 + M365 licence | ₹30,000 + licence |
| Progress reports / attendance | ₹22,000 | ₹16,000 |
| Parent / guardian accounts | ₹25,000 | ₹18,000 |
| Branding, logo & copy polish | ₹15,000 | ₹11,000 |
| Data migration from Excel / WhatsApp | ₹10,000–25,000 | −25% |
| Second tutor seat (scope change) | ₹20,000 + ₹500/mo | ₹15,000 + ₹500/mo |

Usage costs (WhatsApp messages, M365 licence, payment gateway fees) are passed through at cost.

---

## 5. Running cost (India)

| Item | Monthly |
|---|---|
| VPS 2 vCPU / 2–4 GB, Mumbai or Bangalore | ₹700–1,500 |
| Domain `.in` / `.com` (annual ÷ 12) | ₹70–120 |
| HTTPS (Caddy / Let's Encrypt) | ₹0 |
| Cloudflare DNS/CDN | ₹0 |
| Email up to ~3,000/month (Resend) | ₹0 |
| Backups | ₹0–200 |
| **Total infrastructure** | **≈ ₹800–1,800** |
| Care plan — hosting, updates, backups, 30 min edits | **₹2,500/month** (normal ₹3,500) |
| Razorpay (only if payments added) | 2% + GST per transaction |
| Microsoft 365 Business Basic (only for Graph) | ~₹145/user/month |

---

## 6. Recommended quote for an Indian acquaintance

Open with **Tier 3 at ₹60,000**, not the website-only tier. It covers registration, the
student list, Teams links and materials — the parts that save time every week — and leaves
the whiteboard as a ₹10,000 upsell.

If budget is tight, start at **Tier 2 at ₹45,000** and upgrade later by paying the difference.

Avoid quoting below **₹22,000** even for the website: domain, hosting, email setup, testing
and 30 days of support are real work, and under-pricing makes every later change feel
expensive to the client.

---

## 7. Payment and GST

- **50% deposit** to start, **50% on handover**.
- **Methods:** UPI, NEFT/IMPS, or Razorpay invoice.
- **GST:** add 18% if you are GST-registered. SAC **998314** (IT design and development
  services). Below the ₹20 lakh services threshold, registration is usually not required.
- **TDS:** if the client is a business, they may deduct 10% u/s 194J; plan cash flow for it
  and claim it in your return.
- **Invoicing a UK client instead?** Use the GBP sheet; that is an export of services —
  zero-rated GST with an LUT, keep the FIRC/FIRA for the inward remittance.
- **Scope:** one teacher, client supplies content, two revision rounds, 30 days of bug fixes.

---

## 8. Copy-paste quote (INR)

> **TutorFlow — modular quote**
>
> Pick the level you need; upgrade later and pay only the difference.
>
> **1. Website — ₹22,000** (normal ₹30,000)
> Home, about, subjects, prices, testimonials, FAQ, contact. Mobile, HTTPS, domain, deployed.
>
> **2. + Student registrations — ₹45,000** (normal ₹60,000)
> Students create accounts; you see them in a student list; you paste the Teams link and they
> see it after signing in. This is the "register → tutor sees list → tutor shares Teams link"
> model.
>
> **3. + Notes & articles — ₹60,000** (normal ₹80,000)
> Publish notes and attach PDFs, slides or worksheets. Students download them privately.
>
> **4. + Whiteboard — ₹70,000** (normal ₹95,000)
> Per-lesson drawing board with pen, eraser, colours and save-as-PNG. Mouse and touch.
>
> **Included in every tier:** deployment, branding colours/logo, teacher account, one
> 60-minute handover call, 30 days of bug fixes, mobile-tested layout.
>
> **Running cost:** ₹800–1,800/month for the server and domain.
> **Optional care plan:** ₹2,500/month (normal ₹3,500).
>
> **Not included:** payments, email/WhatsApp automation, automatic Teams meeting creation,
> real-time whiteboard, second tutor. Quoted separately.
>
> **Payment:** 50% to start, 50% on handover. Two revision rounds included.
> You own the domain, the data and the code.

---

## 9. UK vs India at a glance

| Tier | UK acquaintance | India acquaintance |
|---|---|---|
| 1. Website | £900 | ₹22,000 |
| 2. + Registrations | £1,800 | ₹45,000 |
| 3. + Notes | £2,400 | ₹60,000 |
| 4. + Whiteboard | £2,850 | ₹70,000 |
| Care plan / month | £49 | ₹2,500 |

Charge from the sheet that matches **where the client is and what currency they pay in** —
not where the students are. An Indian tutor teaching UK students still has Indian costs, so
the INR sheet is usually the fair one; a UK-based tutor paying GBP should get the GBP sheet.
