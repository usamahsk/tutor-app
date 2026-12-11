# TutorFlow v2 — Revised Scope (from client feedback)

Captured 11 Dec 2026. This replaces the earlier "single-teacher 1:1" scope for this client.
Pricing for this scope is reconciled in **[QUOTE-V2.md](QUOTE-V2.md)**; the application design
(screens, routes, data model, Stripe) is in **[ARCHITECTURE-V2.md](ARCHITECTURE-V2.md)**;
technical detail is in **[ARCHITECTURE-ESTIMATE.md](ARCHITECTURE-ESTIMATE.md)** and
**[UK-INTEGRATIONS.md](UK-INTEGRATIONS.md)**.

---

## 1. What the client asked for

| # | Requirement | Notes |
|---|---|---|
| 1 | Subject boards: **AQA, IGCSE** (and others) | Content is organised by exam board, not by teacher |
| 2 | **No teacher name** on the site | Brand-led site; "About us" instead of "About your teacher" |
| 3 | General courses, like `elitemedics.co.uk/ks2` | Course pages, subjects, syllabus, timetables, FAQ |
| 4 | Packages: **3 months / 6 months**, **1:1 or group** | Duration + format are the two purchase choices |
| 5 | Group classes via **YouTube Studio live link** | Tutor goes live in YouTube Studio; students get the watch link |
| 6 | **About us** section | Brand story, no personal tutor profile |
| 7 | Student login shows **classes taken / classes left** and **materials** | Progress + credits, not just a session list |
| 8 | **Whiteboard not needed now** | Keep it switched off; add later if asked |
| 9 | **Stripe payments** | Client accepts ~2% per transaction |
| 10 | Content "like this" | Reference: Elite Medics KS2 page |

Reference site pattern: course landing page with price per month, subject cards, weekly
timetable, syllabus by year, exam-board logos, FAQ, and a student login that holds class
links and materials.

---

## 2. What already exists vs what is new

| Feature | Status | Work |
|---|---|---|
| Landing page, hero, sections | ✅ exists | Restyle copy for brand/courses |
| About section | ⚠️ exists as "About your teacher" | Replace with brand "About us", remove teacher name |
| Course/offering catalogue | ✅ exists | Add board, format, duration fields |
| Exam boards (AQA, IGCSE, OCR, Edexcel) | ❌ new | Field + filter chips + labels |
| Student registration/login | ✅ exists | — |
| Student list for admin | ✅ exists | Add package/credits columns |
| 3 / 6 month packages | ❌ new | Duration + total classes on course |
| 1:1 vs group | ❌ new | Format field; group roster + capacity |
| Classes taken / remaining | ❌ new | Credits on enrollment, counted from delivered classes |
| Notes/articles + file uploads | ✅ exists | Attach to course as well as class |
| Private downloads | ✅ exists | — |
| Teams link per class | ✅ exists | Relabel per format |
| YouTube live link for groups | ⚠️ partial | Accept any URL; label "Join live class" |
| Whiteboard | ✅ exists | **Hide** for v2 |
| Calendar `.ics` | ✅ exists | Keep |
| Stripe payments | ❌ new | Checkout + webhook + paid status + receipts |
| Student dashboard progress | ⚠️ partial | Add "X of Y classes taken / Z left" |
| Materials library | ⚠️ partial | Per-course materials page |
| Multi-tutor | ❌ out of scope | Still one admin/brand |

---

## 3. Data model additions

```
course (was offering)
  id, title, subject, board, level, format(one-to-one|group),
  durationMonths(3|6), totalClasses, price, description, createdAt

cohort (group only)
  id, courseId, name, capacity, schedule, liveUrl, startAt, endAt

enrollment
  id, courseId, studentId, status(pending|paid|active|completed),
  classesTotal, classesUsed, paidAt, stripeSessionId

class/session
  id, courseId, cohortId?, startAt, durationMin,
  liveUrl (Teams or YouTube), whiteboardEnabled(false), createdAt

material/note
  id, courseId?, sessionId?, title, body, file, createdAt

attendance (optional but recommended)
  id, sessionId, studentId, attended(bool), markedAt
```

Credits rule to agree with the client:

- `classesTotal` comes from the package (e.g. 3 months = 12 weekly classes, 6 months = 24).
- `classesUsed` increments when a class is delivered (or when the tutor marks attendance).
- "Classes left" = total − used.

---

## 4. Pages to change or add

- **Home**: brand hero, course cards with board + format + duration, "About us", FAQ.
- **Courses**: filter by board (AQA / IGCSE / OCR / Edexcel) and format (1:1 / group).
- **Course detail**: price, what's included, timetable, syllabus, materials preview, Enroll.
- **Checkout**: Stripe Checkout (or "pay by bank transfer" manual option).
- **Student dashboard**: course card with progress bar `8 / 12 classes`, next class, materials.
- **Class page**: "Join live class" (YouTube) or "Join Teams" (1:1), notes, downloads.
- **Admin**: create course (board, format, duration, total classes), create class/cohort,
  see paid/pending, mark attendance, upload materials.
- **About us**: brand story, no teacher name.
- **Legal**: privacy, cancellation/refund policy (client to supply or approve).

---

## 5. Payments — what to tell the client

### Stripe (UK cards)

| Item | Charge |
|---|---|
| UK cards | **1.5% + 20p** per transaction |
| EEA cards | 2.5% + 20p |
| International cards | 3.25% + 20p |
| Monthly fee | £0 |
| Setup fee | £0 |
| VAT on Stripe's fee | +20% |
| Refund | processing fee is not returned |
| Chargeback | £15 per dispute |

Effective cost including VAT:

| Ticket | Fee | With VAT | Effective |
|---|---|---|---|
| £30 | £0.65 | £0.78 | 2.6% |
| £100 | £1.70 | £2.04 | 2.0% |
| £300 | £4.70 | £5.64 | 1.9% |
| £600 | £9.20 | £11.04 | 1.8% |

So "about 2%" is right for £100+, but small monthly tickets cost nearer 2.6%. Fees are
deducted automatically from the payout — the client does not pay anything upfront.

### If the client is in India

Stripe India and Razorpay both charge roughly **2% + GST** on domestic cards (Razorpay is
usually easier for Indian businesses). UPI can be cheaper. International cards cost more.

### Manual alternative

Bank transfer / UPI, tutor marks the enrollment "paid" in the admin. **0% fees**, but manual
reconciliation and no automatic receipts. Good for the first few students; switch to Stripe
once volume justifies it.

---

## 6. Revised price

### GBP (UK client, pays in pounds)

| Item | Normal | Acquaintance |
|---|---|---|
| Website + About us + brand (no teacher name) | £1,200 | £900 |
| Registration + student dashboard | £1,200 | £900 |
| Notes, materials, private downloads | £800 | £600 |
| 3/6 month packages + credits tracking | £1,200 | £900 |
| 1:1 vs group + group roster/capacity | £650 | £500 |
| Exam boards + filters | £400 | £300 |
| YouTube/Teams live links | £350 | £250 |
| Stripe payments | £1,800 | £1,350 |
| **Total** | **£7,600** | **£5,700** |
| **Bundle price** | **£7,500** | **£5,600** |

Timeline: **12–15 working days** after content and Stripe account are ready.

### INR (Indian client, pays in rupees)

| Item | Normal | Acquaintance |
|---|---|---|
| Website + About us + brand | ₹30,000 | ₹22,000 |
| Registration + dashboard | ₹30,000 | ₹23,000 |
| Notes + materials | ₹20,000 | ₹15,000 |
| Packages + credits | ₹30,000 | ₹25,000 |
| 1:1/group + live links | ₹20,000 | ₹15,000 |
| Exam boards + filters | ₹10,000 | ₹8,000 |
| Payments (Razorpay/Stripe) | ₹30,000 | ₹22,000 |
| **Total** | **₹1,70,000** | **₹1,30,000** |

Timeline: 12–15 working days.

### Monthly

- Care plan: **£49/month** (normal £59) or **₹2,500/month** (normal ₹3,500).
- Infrastructure: £6–16/month or ₹800–1,800/month.
- Stripe/Razorpay fees: passed through at cost.

---

## 7. Phasing (recommended)

**Phase 1 — 7–8 days**
Website, About us, boards, courses, 3/6 month packages, 1:1/group, registration, notes,
student dashboard with credits. Payments manual (bank transfer, admin marks paid).

**Phase 2 — 4–5 days**
Stripe/Razorpay checkout, webhook, paid status, receipts. Switch on when the client has a
business account and a refund policy.

This gets the client selling sooner and separates the payment integration risk.

---

## 8. Open questions before building

1. **Brand name and logo** (no teacher name) — what should the site be called?
2. **Exact boards**: AQA, IGCSE, OCR, Edexcel, WJEC, CIE? Which list?
3. **Package definition**: 3 months = 12 weekly classes? 6 months = 24? Any holiday breaks?
4. **1:1 vs group price** and group size cap (e.g. 15 students).
5. **YouTube links**: students get the unlisted watch link, not Studio. One link per cohort
   or per class? Are recordings available afterwards?
6. **Payments**: Stripe account country and currency; who owns the account? If India,
   Razorpay instead?
7. **Refund/cancellation policy** and what happens to missed classes (credit lost or carried?).
8. **Content**: who writes the syllabus, timetable and FAQ copy? Deadline?
9. **Teacher name**: confirm it is removed everywhere, including class pages and emails.

---

## 9. What not to promise

- No real-time whiteboard (deferred).
- No live video hosting — YouTube/Teams carry the stream.
- No multi-tutor marketplace.
- No automatic YouTube stream creation (the tutor still goes live in Studio).
- No parent accounts unless added later.
- No mobile app.
