# Lean v1 — The Simple, Low-Cost Version

## 1. What you are trying to achieve

One product for a UK tutoring business:

- A **brand website** (home, about, courses, contact, FAQs) where courses can be added,
  edited or removed **without a developer or a deploy**.
- A **teacher area**: create 1:1 and group courses, schedule sessions, paste the Teams link
  (1:1) or the YouTube watch link (group), share notes, see students, enrollments and today's
  sessions.
- A **student area**: today's sessions by time, enrolled courses and progress, session
  status, downloadable notes, more courses to buy, account settings.
- **Stripe** for 3- and 6-month packages, from both the website and the portal.
- Low running cost, low complexity, one person can maintain it.

That is the whole product. Everything else discussed today is optional.

---

## 2. The insight

About 80% of the value comes from six things:

1. A public site that reads courses from a database.
2. Accounts for one teacher and many students.
3. Course + session CRUD.
4. A pasted live-class link.
5. Notes with private downloads.
6. Stripe Checkout + a webhook that grants access.

The expensive 20% is automation and edge cases: Microsoft Graph, YouTube API, cohorts,
credit ledgers, in-app notifications, coupons, waitlists, analytics, multi-currency, parent
accounts. None of it is needed to take the first 50–200 paying students.

**Rule for v1: the teacher pastes links and uploads notes. The app stores, shows and protects
them.** Automation comes later, only when the teacher says "this is taking too long".

---

## 3. The lean stack

Four services, one codebase:

```
                 ┌──────────────────────────────┐
   Website  ────▶│  Next.js on Vercel           │
   Student  ────▶│  /  /courses  /portal        │
   Teacher  ────▶│  /teach                      │
                 └───┬──────────┬───────────┬───┘
                     │          │           │
              ┌──────▼───┐ ┌────▼─────┐ ┌───▼────────┐
              │ Supabase │ │  Stripe  │ │   Resend   │
              │ Postgres │ │ Checkout │ │   email    │
              │ Auth     │ │ webhook  │ └────────────┘
              │ Storage  │ └──────────┘
              └──────────┘
```

Why Supabase instead of Neon + Auth.js + R2:

- **One account** gives database, login, password reset and file storage.
- No password hashing, no session code, no signed-URL code to write.
- Free tier covers 50–200 students comfortably.
- Still standard Postgres — you can move later.

Total services to manage: **Vercel, Supabase, Stripe, Resend**. No AWS, no Lambda, no queue,
no CMS, no Redis.

---

## 4. The lean data model — 8 tables

```
profiles      id, email, name, role ('teacher' | 'student')
courses       id, slug, title, subject, board, level, format ('1:1' | 'group'),
              summary, description, image_url, capacity, status,
              price_3m_pence, classes_3m, price_6m_pence, classes_6m
sessions      id, course_id, student_id?, title, start_at, duration_min,
              join_url, watch_url, studio_url, recording_url, status
enrollments   id, user_id, course_id, months, total_classes, status,
              started_at, expires_at, stripe_session_id
attendance    id, session_id, user_id, status, marked_at
materials     id, course_id, session_id?, title, body, file_path, created_at
payments      id, user_id, course_id, stripe_session_id, amount_pence, status
webhook_events id, event_id, processed_at
```

What is deliberately missing:

| Removed | Replaced by |
|---|---|
| `packages` table | two price columns on `courses` |
| `cohorts` | one course = one group; make a second course for a second group |
| `modules` / `lectures` | session title + notes; a session *is* the lecture |
| `session_participants` | group roster = active enrollments; 1:1 = `sessions.student_id` |
| `credit_ledger` | `taken = count(attendance)`, `left = total_classes − taken` |
| `notifications` table | email only |
| `audit_logs` | not needed for one teacher |
| Stripe Products/Prices | `price_data` built from the course row |

`studio_url` is teacher-only. Students only ever receive `watch_url`.

---

## 5. The screens

### Teacher — three main screens

```
/teach                Today's sessions · students · enrollments · quick actions
/teach/courses        List → create/edit → publish/archive
/teach/courses/[id]   Details · prices · sessions · notes · students
/teach/students       List → profile → enrollments · attendance
```

Create a course in one form:

```
Title, subject, board, level
Format: 1:1 / Group        Capacity (group)
3-month: price, classes    6-month: price, classes
Description, image
[Save draft] [Publish]
```

Add a session in one form:

```
Course, date, time, duration, title
1:1   → paste Teams join link
Group → open YouTube Studio, go live, paste WATCH link
[Save] → appears on student dashboard + reminder email
```

### Student — two main screens

```
/portal               Today · next class · my courses · new notes
/portal/courses/[id]  Sessions + status · progress · notes · join
/portal/account       Profile · password
```

Buy flow: `/courses/[slug]` → choose 3 or 6 months → Stripe → `/portal/courses/[id]`.

---

## 6. What we cut from v1

| Cut | Saving | Add later when |
|---|---|---|
| Microsoft Graph (auto Teams) | 6–10 h + £5.40/mo | teacher schedules > 10 meetings/week |
| YouTube API (auto broadcasts) | 6–10 h | teacher runs > 3 group streams/week |
| Cohorts / multiple groups per course | 8 h | two groups of the same course run at once |
| Credit ledger | 6 h | refunds and manual credits become common |
| In-app notifications | 8 h | students ignore email |
| Coupons | 4 h | marketing starts |
| Waitlists / capacity automation | 6 h | group courses sell out |
| 6-month packages | 4 h | only if not needed at launch (keep if they are) |
| Multi-currency | 6 h | international students |
| Parent accounts | 8 h | parents start paying |
| Recordings library | 6 h | students ask for replays |
| Fancy analytics | 6 h | the basics are not enough |
| **Total** | **~70 h** | |

Kept: 3/6-month packages, 1:1 and group, schedule, attendance, notes/downloads, Stripe,
email, account management, course CRUD, basic dashboard.

---

## 7. Build estimate — ~100 hours

| # | Work | Hours |
|---|---|---|
| 1 | Project setup, schema, Supabase auth, layout | 8 |
| 2 | Website: home, courses, course detail, about, FAQ, contact | 14 |
| 3 | Teacher course CRUD + image upload + publish/archive | 12 |
| 4 | Session CRUD, Teams/YouTube link validation, calendar | 10 |
| 5 | Stripe Checkout, webhook, enrollment, receipts | 12 |
| 6 | Student portal: dashboard, course, session, progress | 14 |
| 7 | Teacher dashboard + students + attendance | 10 |
| 8 | Materials upload + private signed download | 6 |
| 9 | Email: verify, receipt, reminder (24 h) | 5 |
| 10 | Testing, deployment, seed data, handover | 9 |
| | **Total** | **100** |
| | **+15% contingency** | **115** |

### Price

| Rate | 100 h | Fixed with contingency (115 h) |
|---|---|---|
| £34/h friend | £3,400 | **£3,900** |
| £45/h standard | £4,500 | **£5,200** |
| **$5/h (≈£4/h)** | **$500 (≈£395)** | **$575 (≈£455)** |

This fits the original **£5,600** budget — with the optional complexity removed.

### If the rate really is $5/hour

| Scope | Hours | Cost at $5/h | Approx. GBP |
|---|---|---|---|
| Lean v1 | 100 | $500 | £395 |
| Lean + 15% | 115 | $575 | £455 |
| Full MVP | 180 | $900 | £710 |
| Full MVP + 15% | 207 | $1,035 | £815 |
| Production | 322 | $1,610 | £1,270 |
| Production + 15% | 370 | $1,850 | £1,460 |

At $5/h the **build is no longer the expensive part — hosting and support are.** £16–£60/month
is £192–£720/year, which is the same order as the whole lean build. That changes the argument:

- Do not cut features to save build money; the saving is only a few hundred dollars.
- Cut features to reduce **maintenance and support**, which is the real long-term cost.
- Prefer the cheapest stable stack (Supabase free tier, Vercel Pro, Resend free) and avoid
  anything that needs babysitting.

**Cost is not price.** $5/h is roughly £4/h; UK clients expect £35–£60/h for this work. If
$5/h is what you pay a helper, your margin at a £3,900 quote is about 90%. If $5/h is what you
charge the client, you are underpricing by roughly 10× and the low number can make the client
doubt the quality. In that case, use a fixed project price (£3,900–£5,200) or a minimum fee,
not an hourly rate.

### Monthly

| Students | Vercel | Supabase | Resend | Total |
|---|---|---|---|---|
| 50–200 | £16 | £0 | £0 | **£16–17** |
| 500 | £16 | ~£20 | ~£16 | **£52** |
| 1,000 | £16 | ~£20 | ~£16 | **£52–60** |

Plus Stripe ~2% per transaction and ~£1/month domain. The client pays these directly.

---

## 8. Three routes compared

| Route | Build | Monthly | Control | Best if |
|---|---|---|---|---|
| **SaaS** (TutorBird, Teachable + brand site) | 0–20 h or £0–1,500 | £30–£150 | Low | You want paying students this month and accept their flow |
| **Lean custom** (this document) | ~100 h / £3.9k–5.2k | £16–£60 | High | You want your brand, your data, your exact 1:1/group/notes flow |
| **Full custom** (previous plan) | 180–370 h / £7k–12.6k | £17–£60 | Highest | Multi-teacher, automation, scale, investors |

The full build is not wrong — it is just premature. At 50–200 students, the lean build earns
the same money with less code to maintain.

---

## 9. Recommended path

1. **Build the lean v1** (100 h): website, auth, courses, sessions, Stripe, portal, notes,
   email.
2. **Run it for one term.** Watch what the teacher actually repeats.
3. **Add only what hurts**: Graph if meeting creation is the bottleneck, cohorts if two groups
   collide, ledger if credits get disputed, in-app notifications if email is ignored.

This keeps the original £5,600 budget, launches in ~4 weeks, and leaves a clean upgrade path
without a rewrite.

---

## 10. The one-sentence version

> A single Next.js app on Vercel with Supabase for database/login/files, Stripe Checkout for
> 3/6-month packages, Resend for email, and pasted Teams/YouTube links — no Graph, no
> cohorts, no ledger, no microservices. About 100 hours, £16–£60/month, and the teacher runs
> everything from three screens.
