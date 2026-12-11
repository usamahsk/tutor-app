# Application Architecture v2 — Teacher, Student, Website, Stripe

One Next.js app, one Postgres database, three front doors:

- **Public website** — marketing, course catalogue, checkout entry
- **Student portal** (`/portal`) — schedule, courses, materials, account
- **Teacher portal** (`/teach`) — courses, sessions, students, notes, analytics

All three share the same modules. A course created in `/teach` appears on the website and in
the student catalogue without a deploy.

---

## 1. System picture

```
                          ┌─────────────────────────────────────┐
   Visitor ──────────────▶│  PUBLIC WEBSITE                     │
                          │  /  /courses  /about  /faqs         │
                          │  /contact  /legal/*                 │
                          └───────────────┬─────────────────────┘
                                          │
   Student ──────────────▶┌───────────────▼─────────────────────┐
                          │  STUDENT PORTAL  /portal            │
                          │  today · courses · materials · acct │
                          └───────────────┬─────────────────────┘
                                          │
   Teacher ──────────────▶┌───────────────▼─────────────────────┐
                          │  TEACHER PORTAL  /teach             │
                          │  dashboard · courses · sessions     │
                          │  students · payments · notes        │
                          └───────────────┬─────────────────────┘
                                          │  HTTPS + session cookie
                          ┌───────────────▼─────────────────────┐
                          │  NEXT.JS APP (single deployment)    │
                          │  auth · catalog · enrollment        │
                          │  billing · scheduling · materials   │
                          │  notifications · analytics          │
                          └──┬────────┬─────────┬─────────┬─────┘
                             │        │         │         │
                        ┌────▼───┐ ┌──▼─────┐ ┌─▼──────┐ ┌▼──────┐
                        │Postgres│ │ Stripe │ │ Resend │ │  R2   │
                        │ Neon   │ │Checkout│ │ email  │ │ files │
                        └────────┘ └────────┘ └────────┘ └───────┘

   External, link-only:
   Teacher ──▶ Microsoft Teams (1:1 meeting)   ──▶ join URL stored
   Teacher ──▶ YouTube Studio (go live)        ──▶ watch URL stored
   Student ──▶ Teams meeting / YouTube watch   ──▶ opened from portal
```

No video is hosted or proxied. The app stores links and decides who may see them.

---

## 2. Inside the app

```
Browser
  │
  ▼
Next.js on Vercel
  ├─ middleware .............. session check + role gate (/portal, /teach)
  ├─ app/(marketing) ......... ISR, revalidateTag('courses')
  ├─ app/(portal) ............ dynamic, no cache
  ├─ app/(teach) ............. dynamic, no cache
  └─ app/api
       ├─ POST /api/checkout              → billing
       ├─ POST /api/webhooks/stripe       → billing → enrollment
       ├─ GET  /api/sessions/:id/join     → scheduling (302)
       ├─ GET  /api/materials/:id/download→ materials (302 signed)
       └─ POST /api/contact               → notifications

  src/modules/
    auth/           users, sessions, verification, password reset
    catalog/        courses, packages, modules, lectures
    enrollment/     order → entitlement → credit ledger
    billing/        Stripe session, webhook, payments, refunds
    scheduling/     cohorts, sessions, participants, attendance, links
    materials/      notes/articles, R2 upload, signed download
    notifications/  email + in-app, reminders, digests
    analytics/      teacher dashboard aggregates
    admin/          site content, settings, audit
```

Each module has `domain/` (rules), `application/` (use cases), `infrastructure/`
(Prisma, Stripe, Resend, R2), `ui/` (server actions + components). Only `billing` writes
`payments`; only `enrollment` writes `enrollments` and `credit_ledger`.

---

## 3. Route map

```
PUBLIC
  /                          home
  /courses                   catalogue + filters (board, level, format, duration)
  /courses/[slug]            detail, packages, timetable, FAQ, Buy
  /about                     brand "About us" (no teacher name)
  /faqs
  /contact
  /legal/terms | privacy | refunds | cookies
  /login  /register  /verify-email  /forgot-password  /reset-password

STUDENT  /portal
  /portal                    dashboard: today, next class, credits, new materials
  /portal/schedule           day/week list, all sessions
  /portal/courses            enrolled courses
  /portal/courses/[id]       sessions + status, materials, progress
  /portal/sessions/[id]      detail, join, notes, add to calendar
  /portal/materials          all downloadable notes/articles
  /portal/catalog            more courses → checkout
  /portal/account            profile, email, password, notifications
  /portal/account/billing    receipts, payment history
  /portal/checkout/success   pending/paid state (webhook is the truth)

TEACHER  /teach
  /teach                     dashboard + analytics
  /teach/courses             list, create, archive
  /teach/courses/new
  /teach/courses/[id]        details | packages | curriculum | sessions | students | notes
  /teach/sessions            calendar / list, create ad-hoc session
  /teach/sessions/[id]       roster, attendance, links, notes, recording
  /teach/students            list + search
  /teach/students/[id]       enrollments, credits, attendance, payments, manual enroll
  /teach/enrollments         filter by course/status
  /teach/payments            transactions (refund → Stripe dashboard)
  /teach/materials           library
  /teach/settings            brand, contact, email sender, policies
```

---

## 4. Teacher portal

### Dashboard

```
┌──────────────────────────────────────────────────────────────────┐
│ Today                          Tue 15 Dec 2026                   │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌───────────┐ │
│ │ 4 sessions   │ │ 38 students  │ │ 27 active    │ │ £2,340    │ │
│ │ today        │ │ total        │ │ enrollments  │ │ this month│ │
│ └──────────────┘ └──────────────┘ └──────────────┘ └───────────┘ │
│                                                                  │
│ TODAY'S SESSIONS                                                 │
│ 16:00  Y10 Maths · Group    8/12   [Open watch link] [Roster]    │
│ 17:30  Y9 English · 1:1     Aisha  [Open Teams]     [Roster]     │
│ 19:00  Y11 Physics · Group  11/12  [Open watch link] [Roster]    │
│                                                                  │
│ NEEDS ATTENTION                                                  │
│ • 3 students have 0 classes left   • 2 payments pending          │
│ • 1 session has no link yet        • 5 enrollments expire in 7d  │
│                                                                  │
│ 30-DAY TREND                                                     │
│ enrollments ▁▂▃▅▆▆▇█   attendance 92%   refunds 1                │
└──────────────────────────────────────────────────────────────────┘
```

### Course creation flow

```
/teach/courses/new
   │
   ├─ 1. Type        ○ 1:1        ○ Group
   │                   │              │
   │                   │              └─ capacity, cohort schedule
   │                   └─ capacity fixed at 1
   ├─ 2. Details     title, slug, subject, board (AQA/IGCSE/…), level, copy, image
   ├─ 3. Packages    3 months: £X / N classes     6 months: £Y / M classes
   │                 └─ each package gets a Stripe Price ID
   ├─ 4. Curriculum  modules → lectures (title, order, notes, estimated time)
   ├─ 5. Sessions    optional now; can be added any time from /teach/sessions
   ├─ 6. Materials   notes/articles/files, course-level or per session
   └─ 7. Publish     draft → published  (triggers website revalidation)
```

The teacher can skip the curriculum and just create sessions ad hoc. A session may link to a
lecture (`sessions.lecture_id`) or stand alone.

### Sessions

```
Create session
   │
   ├─ course + cohort (group) or student (1:1)
   ├─ date, start time, duration
   ├─ provider:
   │    1:1   → [Create Teams meeting] or paste join URL
   │    Group → [Open YouTube Studio] then paste the WATCH URL
   ├─ optional: link to lecture, notes, recording URL
   └─ save → participants generated → reminders queued (24 h / 1 h)
```

Provider fields are separate on purpose:

| Field | Who sees it | Example |
|---|---|---|
| `join_url` | Teacher + enrolled student | Teams join link |
| `watch_url` | Teacher + enrolled student | `youtube.com/live/…` |
| `studio_url` | **Teacher only** | `studio.youtube.com/…` |
| `recording_url` | Teacher + enrolled student | replay link |

> **Important:** students must never receive the YouTube Studio link. Studio is the
> broadcaster console, not a viewer page. The teacher goes live there and copies the
> **watch** URL into the session. The portal stores both, and the student API only ever
> returns `watch_url`.

### Students list

```
┌───────────────┬──────────────────────┬──────────────────────┬─────────┬──────────┐
│ Student       │ Enrolled courses     │ Progress             │ Credits │ Status   │
├───────────────┼──────────────────────┼──────────────────────┼─────────┼──────────┤
│ Aisha Rahman  │ Y10 Maths (Group)    │ 7/12 classes         │ 5 left  │ Active   │
│               │ Y9 English (1:1)     │ 3/12 classes         │ 9 left  │ Active   │
│ Daniel Okafor │ Y11 Physics (Group)  │ 2/12 classes         │ 10 left │ Active   │
└───────────────┴──────────────────────┴──────────────────────┴─────────┴──────────┘
```

Row actions: view profile, manual enroll, adjust credits (audited), resend invite, refund
(opens Stripe).

---

## 5. Student portal

### Dashboard

```
┌──────────────────────────────────────────────────────────────────┐
│ Good afternoon, Aisha                          Tue 15 Dec 2026   │
│                                                                  │
│ TODAY                                                            │
│ 16:00  Y10 Maths · Group      [Join live class]   in 2 h         │
│ 17:30  Y9 English · 1:1       [Join Teams]        in 3.5 h       │
│                                                                  │
│ MY COURSES                                                       │
│ ┌────────────────────────────┐ ┌────────────────────────────┐    │
│ │ Y10 Maths · Group          │ │ Y9 English · 1:1           │    │
│ │ 7 of 12 classes taken      │ │ 3 of 12 classes taken      │    │
│ │ ███████░░░░░  5 left       │ │ ██░░░░░░░░░░  9 left       │    │
│ │ Next: Tue 16:00            │ │ Next: Tue 17:30            │    │
│ │ [Open course]              │ │ [Open course]              │    │
│ └────────────────────────────┘ └────────────────────────────┘    │
│                                                                  │
│ NEW MATERIALS                                                    │
│ • Algebra worksheet 3 · Y10 Maths · PDF · 2 MB                   │
│ • Essay structure notes · Y9 English · Article                   │
│                                                                  │
│ [Browse more courses →]                                          │
└──────────────────────────────────────────────────────────────────┘
```

### Course detail

```
Y10 Maths · Group                    Board: AQA · 3-month package

Progress  ███████░░░░░  7/12      Credits left: 5
Next session: Tue 16:00 · Group · 60 min

SESSIONS
┌────────────┬──────────┬──────────┬──────────────┬───────────────┐
│ Date       │ Time     │ Type     │ Status       │ Actions       │
├────────────┼──────────┼──────────┼──────────────┼───────────────┤
│ Tue 15 Dec │ 16:00    │ Group    │ ● Live now   │ [Join]        │
│ Thu 17 Dec │ 16:00    │ Group    │ Upcoming     │ [Add to cal]  │
│ Tue 22 Dec │ 16:00    │ Group    │ Upcoming     │ —             │
│ Tue 8 Dec  │ 16:00    │ Group    │ ✓ Attended   │ [Notes]       │
│ Thu 10 Dec │ 16:00    │ Group    │ ✗ Missed     │ [Notes]       │
└────────────┴──────────┴──────────┴──────────────┴───────────────┘

MATERIALS
• Algebra worksheet 3 · PDF · [Download]
• Week 5 recap · Article · [Read]
```

Session status is derived, not stored blindly:

| Shown | Rule |
|---|---|
| Locked | now < access_start |
| Upcoming | start is in the future |
| Live now | start − 10 min ≤ now ≤ end |
| Completed | ended and attended |
| Missed | ended and absent (credit already deducted or carried per policy) |
| Cancelled | teacher cancelled |

---

## 6. Website

```
┌──────────────────────────────────────────────────────────────┐
│ LOGO        Courses   About   FAQs   Contact      [Log in]   │
├──────────────────────────────────────────────────────────────┤
│ HERO: exam-board tutoring, 1:1 or small group                │
│       [Browse courses]  [Book a call]                        │
├──────────────────────────────────────────────────────────────┤
│ BOARDS: AQA · IGCSE · OCR · Edexcel                          │
├──────────────────────────────────────────────────────────────┤
│ FEATURED COURSES  (from Postgres, published only)            │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐          │
│ │ Y10 Maths    │ │ Y11 Physics  │ │ Y9 English   │          │
│ │ Group · AQA  │ │ 1:1 · IGCSE  │ │ Group · AQA  │          │
│ │ from £X/mo   │ │ from £Y/mo   │ │ from £Z/mo   │          │
│ └──────────────┘ └──────────────┘ └──────────────┘          │
├──────────────────────────────────────────────────────────────┤
│ HOW IT WORKS · ABOUT US · TESTIMONIALS · FAQ PREVIEW         │
├──────────────────────────────────────────────────────────────┤
│ FOOTER: contact · legal · boards · social                    │
└──────────────────────────────────────────────────────────────┘
```

**No redeploy for course changes.** The teacher saves a course and the app calls
`revalidateTag('courses')` and `revalidateTag('course:' + slug)`. The public pages are
statically cached but refresh on save.

Archive, don't delete. A course with active enrollments is set to `archived`: it disappears
from the catalogue, but enrolled students keep access to sessions and materials.

---

## 7. Domain model

```
users ──1:N──▶ enrollments ──N:1──▶ packages ──N:1──▶ courses
  │                 │                                    │
  │                 └──1:N──▶ credit_ledger              ├──1:N──▶ modules ──1:N──▶ lectures
  │                                                      ├──1:N──▶ cohorts
  │                                                      ├──1:N──▶ sessions ──1:N──▶ session_participants
  │                                                      └──1:N──▶ materials
  ├──1:N──▶ payments
  └──1:N──▶ notifications

sessions ──1:N──▶ attendance
sessions ──N:1──▶ lectures (optional)
materials ──N:1──▶ sessions (optional)
```

| Table | Key columns |
|---|---|
| `users` | id, email, password_hash, name, role, email_verified_at |
| `courses` | id, slug, title, subject, board, level, format, summary, description, status, hero_image |
| `packages` | id, course_id, name, duration_months, total_classes, price_pence, stripe_price_id, active |
| `modules` | id, course_id, title, position |
| `lectures` | id, module_id, title, position, content_md, est_minutes |
| `cohorts` | id, course_id, name, capacity, schedule_json, start_at, end_at, status |
| `enrollments` | id, user_id, package_id, cohort_id?, status, access_start, access_end |
| `credit_ledger` | id, enrollment_id, delta, reason, session_id?, note, created_at |
| `sessions` | id, course_id, cohort_id?, lecture_id?, title, start_at, duration_min, provider, join_url, watch_url, studio_url, recording_url, status |
| `session_participants` | session_id, user_id, enrollment_id |
| `attendance` | id, session_id, user_id, status, marked_at, marked_by |
| `materials` | id, course_id?, session_id?, title, type, body_md, file_key, visibility |
| `payments` | id, user_id, enrollment_id?, stripe_session_id, amount_pence, currency, status |
| `notifications` | id, user_id, type, payload_json, read_at |
| `webhook_events` | id, provider, event_id, processed_at |

**Credits are a ledger, not a counter.** Buying adds `+12`; attending adds `−1`. The balance
is `SUM(delta)`, so it can be audited and corrected without losing history.

---

## 8. Live class flows

### 1:1 — Microsoft Teams

```
Teacher                          App                         Student
   │                              │                             │
   ├─ Create session ────────────▶│                             │
   │                              │                             │
   ├─ Option A (MVP):             │                             │
   │   create meeting in Teams ──▶│                             │
   │   paste join URL ───────────▶│ store join_url              │
   │                              │                             │
   ├─ Option B (add-on):          │                             │
   │   click "Create Teams mtg" ─▶│ Graph API ──▶ joinWebUrl    │
   │                              │ store join_url              │
   │                              │                             │
   │                              │◀─ open session ─────────────┤
   │                              │  auth + enrollment check    │
   │                              ├─ 302 to join_url ──────────▶│ Teams
```

Graph API option needs `OnlineMeetings.ReadWrite`, an M365 licence, and admin consent.
Manual paste needs none of that and is the recommended launch path.

### Group — YouTube

```
Teacher                          App                         Student
   │                              │                             │
   ├─ Open YouTube Studio ───────▶│ (teacher-only link)         │
   ├─ Go Live, copy WATCH URL ───▶│                             │
   │   paste watch URL ──────────▶│ store watch_url             │
   │                              │ store studio_url (private)  │
   │                              │                             │
   │                              │◀─ "Join live class" ────────┤
   │                              │  auth + enrollment check    │
   │                              │  time window check          │
   │                              ├─ 302 to watch_url ─────────▶│ YouTube
```

The join endpoint checks: logged in, active enrollment, session not cancelled, and
`start − 15 min ≤ now ≤ end + 30 min`. This keeps links out of page HTML and lets the teacher
change a link without editing every page.

---

## 9. Stripe

### The rule

The browser sends **one id** — `packageId`. The server loads the price from Postgres, checks
the user, builds the Checkout Session, and returns the Stripe URL. The browser never sends an
amount, a currency, or a line-item list.

```
POST /api/checkout   { packageId: "pkg_456" }
   │
   ├─ require login
   ├─ load package + course (active, published)
   ├─ price = package.price_pence / stripe_price_id   ← server-side
   ├─ create Checkout Session (metadata: userId, packageId, courseId)
   └─ 303 → session.url
```

### Session configuration

```ts
const session = await stripe.checkout.sessions.create({
  mode: 'payment',
  line_items: [{ price: pkg.stripePriceId, quantity: 1 }],
  customer_email: user.email,
  client_reference_id: user.id,
  metadata: {
    userId: user.id,
    packageId: pkg.id,
    courseId: pkg.courseId,
    cohortId: cohort?.id ?? '',
  },
  success_url: `${BASE_URL}/portal/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
  cancel_url: `${BASE_URL}/courses/${course.slug}?checkout=cancelled`,
  allow_promotion_codes: true,
  billing_address_collection: 'required',
  automatic_tax: { enabled: VAT_REGISTERED },
});
```

As JSON, the same payload:

```json
{
  "mode": "payment",
  "line_items": [{ "price": "price_123", "quantity": 1 }],
  "customer_email": "student@example.com",
  "client_reference_id": "usr_123",
  "metadata": {
    "userId": "usr_123",
    "packageId": "pkg_456",
    "courseId": "crs_789",
    "cohortId": "coh_012"
  },
  "success_url": "https://example.co.uk/portal/checkout/success?session_id={CHECKOUT_SESSION_ID}",
  "cancel_url": "https://example.co.uk/courses/y10-maths?checkout=cancelled",
  "allow_promotion_codes": true,
  "billing_address_collection": "required",
  "automatic_tax": { "enabled": false }
}
```

### Price IDs vs inline `price_data`

| Approach | Use when | Trade-off |
|---|---|---|
| **Stripe Price ID** (recommended) | Normal case | Prices managed in Stripe, clean reporting, coupons and tax work; DB stores the ID |
| `price_data` built server-side | Teacher edits prices in your admin and you do not want to sync Stripe | Every change creates a new price object; reporting is messier |

Either way the payload is built **server-side**. A JSON config file is fine for
`success_url`, `cancel_url`, `payment_method_types`, `locale`, `allow_promotion_codes` — but
**not** for the amount.

### Webhook is the source of truth

```
checkout.session.completed
   │
   ├─ verify Stripe signature
   ├─ insert event id into webhook_events (duplicate? stop)
   ├─ mark payment paid
   ├─ create enrollment (status active, access window)
   ├─ credit_ledger +total_classes
   ├─ send receipt + welcome email
   └─ revalidateTag('enrollments:' + userId)

checkout.session.expired      → mark payment failed
charge.refunded               → mark payment refunded, revoke access per policy
payment_intent.payment_failed → mark payment failed, notify student
```

The success page shows "payment processing" until the webhook lands. It never grants access
itself — otherwise a user could open the success URL without paying.

### Website and portal

Both call the same endpoint:

- Website "Buy" → if logged out, go to `/register?next=/courses/[slug]&package=pkg_456`;
  after login, resume checkout.
- Portal "Enroll" → straight to checkout.
- After payment, both land on `/portal/courses/[id]`.

No separate Stripe integration for the website — same code, same webhook, same entitlements.

---

## 10. Feature parity — teacher vs student

| Capability | Public | Student | Teacher |
|---|---|---|---|
| View published courses | ✓ | ✓ | ✓ |
| View draft/archived courses | — | — | ✓ |
| Create / edit / archive course | — | — | ✓ |
| Manage packages and prices | — | — | ✓ |
| Define modules and lectures | — | — | ✓ |
| Buy a package | ✓ after login | ✓ | — (manual enroll) |
| View own enrollments | — | ✓ | ✓ (all) |
| View another student's enrollments | — | — | ✓ |
| Today's schedule | — | own | all |
| Join 1:1 Teams session | — | own | host |
| Watch group session | — | enrolled | ✓ + Studio link |
| Create / reschedule / cancel session | — | — | ✓ |
| Mark attendance | — | — | ✓ |
| See credit balance | — | own | all |
| Adjust credits | — | — | ✓ (audited) |
| Upload notes / materials | — | — | ✓ |
| Download materials | — | enrolled | ✓ |
| Add session to calendar (.ics) | — | ✓ | ✓ |
| Payment history / receipts | — | own | all |
| Refund | — | — | via Stripe dashboard |
| In-app + email notifications | — | ✓ | ✓ |
| Analytics | — | own progress | business dashboard |
| Edit profile / password | — | ✓ | ✓ |
| Delete account | — | ✓ (phase 2) | — |
| Contact form | ✓ | ✓ | — |

### Gaps this exposes (decide before build)

1. **Group link** — students must get the watch URL, never the Studio URL. Confirm the
   teacher understands this; otherwise the feature is a security hole.
2. **Teams automation** — manual paste (free, fast) vs Graph API (licence, admin consent,
   ~6–10 h extra). Recommend manual first.
3. **Guest checkout** — account-first is simpler and safer. Guest checkout needs an account
   claim step after payment.
4. **Course deletion** — archive, never hard-delete, or students lose purchased access.
5. **Recordings** — link only, or upload to R2? Link only at launch.
6. **Missed classes** — credit lost or carried? This is a business rule, and it changes the
   credit ledger logic.
7. **Group capacity** — hard cap at checkout, or allow oversell with a waitlist?
8. **Refunds** — who triggers, and does access end immediately?
9. **Parent accounts** — not in v1; would add a guardian role and email preferences.
10. **Timezone** — store UTC, display `Europe/London`; confirm if students are abroad.

---

## 11. Access control

Every request is checked in this order:

```
1. Is there a session?              → else redirect /login
2. Does the role match the area?    → student ≠ /teach, teacher ≠ /portal write
3. Does the user own the row?       → enrollment.user_id, payment.user_id
4. Is the enrollment active?        → status = active and now within access window
5. Is the session/material visible? → course published or user enrolled
```

Rules that must not be bent:

- The join endpoint checks enrollment server-side; the page does not hide links with CSS.
- Material downloads go through a route that re-checks access and returns a short-lived
  signed URL (R2), never a public object URL.
- Teacher-only fields (`studio_url`, internal notes) are stripped in the student DTO, not
  hidden in the template.
- Prices come from the database, never from the request body.

---

## 12. Build order

| Phase | Scope | Why first |
|---|---|---|
| A | Schema, auth, course/package CRUD, public site, revalidation | The website must be DB-driven from day one |
| B | Stripe checkout, webhook, enrollment, credits | Money path must be correct before sessions |
| C | Sessions, Teams/YouTube links, attendance, join guard | Core daily use |
| D | Materials, email reminders, in-app notifications | Retention and support reduction |
| E | Analytics, refunds, hardening, accessibility | Polish and operations |

This maps to the phased quote in **[QUOTE-V2.md](QUOTE-V2.md)**: A–D is the 130-hour v1;
E plus the deferred features is Phase 2.
