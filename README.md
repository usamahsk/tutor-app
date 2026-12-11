# TutorFlow — 1:1 tutoring SaaS (working demo)

A complete, runnable reference build for the first buyer:

> Landing page → student registration → tutor publishes offerings → student enrolls →
> 1:1 session on **Microsoft Teams** → shared notes/articles → **optional whiteboard**.

**Scope: single-teacher deployment.** One fixed teacher runs the site; public registration
creates students only. There is no multi-tenancy and no public tutor signup. The teacher
can also enroll a student manually (offline payment, phone booking, admin).

It is intentionally a **small modular monolith** — one deployable, no build step, no cloud
dependencies — so you can demo it, quote it, and then swap the storage/payment/video layers
for production services without rewriting the product.

**Visual design:** an editorial studio palette rather than a generic SaaS gradient —
warm paper (`#f6f1e6`), deep forest (`#1e4738`) and terracotta (`#a84a24`); Fraunces for
display type and Instrument Sans for UI; square corners; inline SVG line icons (no icon
library, no gradients). All tokens live in `public/styles.css` under `:root`.

**Docs:** [RUNBOOK.md](RUNBOOK.md) for install, handover, deployment and troubleshooting;
[PRICING.md](PRICING.md) for the UK pricing sheet, acquaintance rates and add-ons;
[QUOTE.md](QUOTE.md) for the four cumulative tiers (website → registrations → notes → whiteboard);
[QUOTE-IN.md](QUOTE-IN.md) for the same tiers priced for the Indian market in INR;
[SCOPE-V2.md](SCOPE-V2.md) for the rewritten brief, [ARCHITECTURE-V2.md](ARCHITECTURE-V2.md)
for the application/route/data/Stripe design, [UK-INTEGRATIONS.md](UK-INTEGRATIONS.md)
for Stripe/Teams/YouTube/email details, [ARCHITECTURE-ESTIMATE.md](ARCHITECTURE-ESTIMATE.md)
for the 180/322-hour estimate, and [QUOTE-V2.md](QUOTE-V2.md) for how the £5,600 quote maps
to the new scope. [LEAN-V1.md](LEAN-V1.md) is the simplified ~100-hour version.

---

## 1. Run it

```bash
npm install
npm start
# open http://localhost:3000
```

Or with Docker:

```bash
docker compose up --build
# open http://localhost:3000
```

**Demo accounts (seeded automatically):**

| Role | Email | Password |
|---|---|---|
| Tutor (fixed teacher) | `tutor@demo.com` | `password123` |
| Student | `student@demo.com` | `password123` |

The tutor account is the **fixed teacher** for this deployment. Public `/register` always
creates a student — there is no way to sign up as a teacher.

Data lives in `data/db.json`; uploads in `uploads/`. Delete `data/db.json` to reseed.

**Client demo:** open **http://localhost:3000/guide** for a self-guided walkthrough, or use the
demo bar to switch between the teacher and student views. See section 5 for deploying it.

---

## 2. What the user sees (screen by screen)

```
┌──────────────────────────────────────────────────────────────────────┐
│ TutorFlow      Tutors  How it works  Pricing        Log in  [Get started] │
├──────────────────────────────────────────────────────────────────────┤
│  1:1 online tutoring · powered by Microsoft Teams                     │
│  Your tutor. Your time. One simple link.                              │
│  [Find a tutor]  [I'm a tutor →]        ┌──────────────────────────┐  │
│  3 Tutors · 4 sessions · 1 student      │ Next session             │  │
│                                          │ IGCSE Maths — Algebra    │  │
│                                          │ Tue 10:00 · [Join Teams] │  │
│                                          │ 📄 Notes  📎 Papers  🖊️  │  │
│                                          └──────────────────────────┘  │
├──────────────────────────────────────────────────────────────────────┤
│ How it works:  1 Register  →  2 Enroll  →  3 Meet on Teams           │
├──────────────────────────────────────────────────────────────────────┤
│ Available 1:1 offerings      [Become a tutor]                         │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐                         │
│ │ Mathematics│ │ English    │ │ Physics    │                         │
│ │ IGCSE Maths│ │ Spoken Eng │ │ A-Level    │                         │
│ │ £25/session│ │ £20        │ │ £30        │                         │
│ │ [View]     │ │ [View]     │ │ [View]     │                         │
│ └────────────┘ └────────────┘ └────────────┘                         │
├──────────────────────────────────────────────────────────────────────┤
│ Features · Pricing (Launch £4,500 / Teach & Collect £8,500) · CTA        │
└──────────────────────────────────────────────────────────────────────┘
```

**Student flow**

1. `/register` → student account created (no role choice) → `/student`.
2. Landing `/` → pick an offering → `/offerings/:id` → **Enroll**.
3. `/student` shows the offering, its upcoming sessions, note counts, and **Join Teams**.
4. `/sessions/:id` shows the Teams button, notes/articles, private file downloads,
   **Add to calendar** (.ics) and whiteboard.
5. `/sessions/:id/whiteboard` — optional drawing board.

**Tutor flow**

1. Log in with the seeded teacher account (or the account you provision) → `/tutor`.
2. **+ Offering** → title, subject, level, description, price, duration.
3. **+ Schedule session** → pick offering, date/time, paste the Teams join link,
   toggle whiteboard → creates the session for all enrolled students.
4. `/tutor/sessions/:id` → see enrolled students, publish a note/article,
   attach a PDF/slide/worksheet, open the whiteboard.
5. `/tutor/students` → every student, their enrollments and next session.
6. `/tutor` → totals, offerings, all sessions with note counts.

**Public visitor** can browse the landing page and every offering without an account.
Enrolling requires registration.

---

## 3. Architecture (demo)

```
Browser ──HTTP──▶ Express (server.js)
                    │  express-session (in-memory)
                    │  EJS server-rendered views
                    │  multer → uploads/
                    ▼
                 store.js → data/db.json   (swap: Postgres)
```

- **No client framework** — server-rendered EJS, ~1 CSS file, one tiny JS file.
- **Auth** — email + password (bcrypt), session cookie.
- **Roles** — `tutor` / `student`; routes guarded by `requireAuth(role)`.
- **Access control** — only the owning tutor or an enrolled student can open a session,
  its notes and its whiteboard.
- **Meetings** — the tutor pastes a Teams join URL; the app stores and presents it.
- **Whiteboard** — a local HTML canvas (pen/eraser/colour/size/clear/save PNG).

### File map

| File | Responsibility |
|---|---|
| `server.js` | routes, auth, access control, uploads |
| `store.js` | JSON persistence + seed data |
| `views/landing.ejs` | public marketing + catalogue |
| `views/guide.ejs` | guided client walkthrough |
| `views/partials/demo-bar.ejs` | role switch / reset bar (demo mode) |
| `views/register.ejs`, `login.ejs` | auth |
| `views/tutor-dashboard.ejs` | tutor home |
| `views/offering-form.ejs`, `session-form.ejs` | create offering/session |
| `views/session.ejs` | session detail, notes, enrolled students |
| `views/student-dashboard.ejs` | student home |
| `views/offering.ejs` | public offering detail + enroll |
| `views/whiteboard.ejs` + `public/whiteboard.js` | optional board |
| `public/styles.css` | design system |
| `render.yaml`, `fly.toml`, `Caddyfile`, `docker-compose.prod.yml` | deploy targets |

### Data model

```
user        id, name, email, passwordHash, role(tutor|student), bio, createdAt
offering    id, tutorId, title, subject, description, price, durationMin, level, createdAt
session     id, offeringId, tutorId, startAt, durationMin, teamsUrl,
            whiteboardEnabled, createdAt
enrollment  id, offeringId, studentId, status, createdAt
note        id, sessionId, tutorId, title, body, file, originalName, createdAt
```

Key relationships:

- one tutor → many offerings
- one offering → many sessions
- one offering → many enrollments (students)
- one session → many notes (article text and/or one attachment)

In Postgres this becomes the same five tables with FK constraints; `session.startAt`
should be `timestamptz` (store UTC, render in the viewer's timezone).

---

## 4. Routes

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/` | public | landing + catalogue |
| GET | `/guide` | public | guided client walkthrough (demo mode) |
| GET | `/offerings/:id` | public | offering detail |
| GET/POST | `/register` | public | create account |
| GET/POST | `/login` | public | sign in |
| POST | `/logout` | auth | sign out |
| GET | `/dashboard` | auth | role redirect |
| POST | `/demo/login/:role` | demo only | password-free teacher/student view |
| POST | `/demo/reset` | demo only | restore seed data + clear uploads |
| GET | `/tutor` | tutor | tutor home |
| GET | `/tutor/students` | tutor | all students, enrollments, next session |
| GET/POST | `/tutor/offerings/new` | tutor | create offering |
| GET/POST | `/tutor/sessions/new` | tutor | schedule session |
| GET | `/tutor/sessions/:id` | tutor (owner) | session console |
| POST | `/tutor/sessions/:id/notes` | tutor (owner) | publish note + file |
| GET | `/student` | student | student home |
| POST | `/offerings/:id/enroll` | student | enroll |
| POST | `/tutor/offerings/:id/enroll` | tutor (owner) | add a student by email |
| GET | `/sessions/:id` | enrolled / owner | session view |
| GET | `/sessions/:id/calendar.ics` | enrolled / owner | calendar invite download |
| GET | `/files/:noteId` | enrolled / owner | private file download |
| GET | `/notes/:id/download` | enrolled / owner | note as .txt download |
| GET | `/sessions/:id/whiteboard` | enrolled / owner | optional board |
| GET | `/health` | public | liveness |

---

## 5. Show it to a client (deploy)

The build includes a **client-review layer** so the demo explains itself:

- **`/guide`** — a printable walkthrough inside the product: seven numbered steps, direct
  links, demo accounts, what is included and what is deliberately not. No separate PDF.
- **Demo bar** on every page — switch teacher ⇄ student, open the guide, reset data.
- **One-click roles** — `/demo/login/teacher` and `/demo/login/student` (no password typing).

These routes are controlled by `DEMO_MODE`, which defaults to **on**. For a real deployment set
`DEMO_MODE=off`: the password-free demo login and reset routes return 404, and the demo bar and
guide links disappear.

### 5.1 Fastest — share your laptop through a tunnel (2 minutes)

Best for a live call while the app runs on your machine. No account or server needed with
Cloudflare's quick tunnel.

```bash
# terminal 1
npm start                                  # http://localhost:3000

# terminal 2 (any one of these)
cloudflared tunnel --url http://localhost:3000
# or
npx localtunnel --port 3000
# or (free ngrok shows a one-click “Visit site” warning page)
ngrok http 3000
```

Cloudflare prints a public `https://…trycloudflare.com` URL — send that to the client. Keep both
terminals open; closing them kills the link. The URL changes each time you start it, so send it
at the start of the call.

### 5.2 Render — free public URL, no server to manage

`render.yaml` is a ready Blueprint.

1. Push this folder to a GitHub repo.
2. Render dashboard → **New → Blueprint** → pick the repo.
3. Render reads `render.yaml`, runs `npm ci && npm start`, and generates `SESSION_SECRET`.
4. Open the service URL + `/guide`.

Free plan uses an **ephemeral filesystem**: JSON data and uploads reset on restart or redeploy.
That is fine for a walkthrough (the Reset button does the same thing on demand). For persistence,
upgrade the service and add a disk mounted at `/data`, then set
`DATA_FILE=/data/db.json` and `UPLOAD_DIR=/data/uploads`.

### 5.3 Fly.io — container + persistent volume

```bash
fly launch --no-deploy                 # keeps fly.toml; pick a unique app name
fly volumes create tutorflow_data --size 1
fly secrets set SESSION_SECRET="$(openssl rand -hex 32)"
fly deploy
fly open
```

`fly.toml` already sets `DATA_FILE=/data/db.json`, `UPLOAD_DIR=/data/uploads`, `DEMO_MODE=on`
and a health check. Change `primary_region` if needed.

### 5.4 VPS with Docker + Caddy — custom domain + automatic HTTPS

```bash
# on the server, in this folder
DOMAIN=demo.yourdomain.com \
SESSION_SECRET="$(openssl rand -hex 32)" \
docker compose -f docker-compose.prod.yml up -d --build
```

Point an **A record** for `DOMAIN` at the server and open ports 80/443. Caddy obtains and renews
the TLS certificate; the app itself is not published directly. Data and uploads live in the
`tutorflow-data` volume.

### 5.5 Railway or any other container host

- Build with the included `Dockerfile`; start command `npm start`; the host injects `PORT`.
- Set `SESSION_SECRET` and `DEMO_MODE=on` (or `off` for production).
- Attach a volume at `/data` and set `DATA_FILE=/data/db.json`, `UPLOAD_DIR=/data/uploads`.
- Health check path: `/health`.

### Environment variables

| Var | Required | Notes |
|---|---|---|
| `SESSION_SECRET` | yes in production | long random string (`openssl rand -hex 32`) |
| `DEMO_MODE` | no | default `on`; set `off` to disable demo login/reset/guide |
| `PORT` | no | default 3000; hosts usually inject it |
| `DATA_FILE` | no | default `./data/db.json` (demo JSON store) |
| `UPLOAD_DIR` | no | default `./uploads`; point at a volume in production |
| `CURRENCY` | no | default `£`; set `$` or `₹` if needed |
| `TIME_ZONE` | no | display timezone, e.g. `Europe/London` |
| `SEED_DEMO` | no | `off` starts with an empty database (real handover) |

### Demo-day checklist

- [ ] Open `/guide` first and let the client drive, or drive it yourself from the steps.
- [ ] Press **Reset data** before the call so counts and notes are clean.
- [ ] Show the teacher view, then switch to the student view from the demo bar.
- [ ] Show one private download and the 403/redirect privacy check.
- [ ] Keep a fallback: a screenshots PDF or the tunnel if the venue Wi-Fi fails.

### Health check

`GET /health` → `{ "ok": true, "uptime": 123.4 }`


---

## 6. Production architecture (when you quote the real build)

```
                     ┌──────────────────────────────┐
 visitor ──TLS──▶    │ CDN / edge (Cloudflare)      │
                     │ cache static, TLS, WAF       │
                     └──────────────┬───────────────┘
                                    ▼
                    ┌──────────────────────────────────────┐
                    │ Next.js (or Express) — modular       │
                    │ monolith, stateless, 2+ instances    │
                    └───┬──────────┬──────────┬────────────┘
                        │          │          │
                   Postgres     Redis       S3/R2
                   (Prisma)    sessions     files
                        │
                  outbox → queue (BullMQ) → workers
                        │
        ┌───────────────┼────────────────┬─────────────────┐
        ▼               ▼                ▼                 ▼
    Stripe          Resend/SES     Twilio/WhatsApp   Microsoft Graph
    payments         email          reminders         create Teams links
```

Swap list (demo → production):

| Demo | Production |
|---|---|
| `data/db.json` | Postgres + Prisma/Drizzle, migrations |
| in-memory sessions | Redis session store (`connect-redis`) |
| local `uploads/` | S3/R2 + signed URLs |
| mock enroll | Stripe Checkout + webhooks |
| pasted Teams link | Microsoft Graph `onlineMeetings` (auto-create) |
| none | email + WhatsApp reminders (24h / 1h) |
| local canvas | Excalidraw/tldraw with realtime sync (Liveblocks/Yjs) |
| console logs | structured logs + Sentry + uptime monitor |
| single instance | 2+ behind a load balancer, DB backups/PITR |

### Meeting links — two levels

1. **Now (demo):** tutor pastes the Teams join URL. Zero integration, works today.
2. **Later (chargeable):** OAuth app with Microsoft Graph — “Create Teams meeting”
   button inside the app, automatic link + calendar invite. Requires an Azure AD app
   registration and `OnlineMeetings.ReadWrite` permission. This is a paid add-on.

### Payments — two levels

1. **Now:** enrollment is free/mock.
2. **Later:** Stripe Checkout; `enrollment.status = pending|paid|refunded`;
   webhook is the source of truth. For tutors keeping their own Stripe, use Stripe Connect.

---

## 7. What to charge for (feature → plan)

> **Single-teacher note:** the teacher's own site sells *sessions/packages* to students
> (see the landing page). The bundles below are what **you** quote the teacher for building
> and running the platform — drop the multi-tutor items unless the scope changes.
>
> Full UK pricing, acquaintance rates, add-ons, payment terms and the copy-paste quote live
> in **[PRICING.md](PRICING.md)**. Short version:

### Launch — £4,500 (acquaintance £3,400)
- Everything this demo already does: landing, registration, offerings, sessions, Teams
  link, notes + attachment, private downloads, `.ics`, students page, optional whiteboard
- Deployed, branded, teacher provisioned, handover call, 30 days of fixes

### Teach & Collect — £8,500 (acquaintance £6,400)
- Launch plus Stripe payments/receipts, email reminders, Postgres, backups, analytics

### Studio — £14,000 (acquaintance £10,500)
- Teach & Collect plus Graph API Teams creation, WhatsApp reminders, recurring sessions,
  progress reports, two tutor seats

### Care plans
| Plan | Price | Includes |
|---|---|---|
| Essential | £59/mo (friend £49) | hosting, TLS, daily backups, uptime, 30 min edits |
| Growth | £129/mo (friend £103) | + 3 h edits, monthly report, priority response |

### Add-ons (high margin)
| Add-on | Price |
|---|---|
| WhatsApp reminders | £1,200 + usage |
| Auto-create Teams meetings (Graph API) | £2,400 + M365 licence |
| Stripe payments + receipts | £1,800 |
| Progress reports / attendance | £1,400 |
| Extra tutor seat (scope change) | £1,200 + £15/mo |
| Branding & copy polish | £900 |
| Data migration from spreadsheets | £600–£1,500 |
| Setup / domain / business email | £250 |

---

## 8. Scope & quote guide

| Phase | Scope | Effort (1 dev) | Price guide |
|---|---|---|---|
| **Launch (this demo)** | Landing, auth, offerings, sessions, Teams link, notes, optional board | 5–7 days | £3,400–4,500 |
| **Teach & Collect** | Postgres, Stripe, reminders, custom domain, analytics, backups | 12–15 days | £6,400–8,500 |
| **Studio** | Graph API Teams, WhatsApp, recurring sessions, reports, 2 tutors | 20–25 days | £10,500–14,000 |
| **SaaS-ification** | Multi-tenant, subscriptions, onboarding, billing portal — **out of scope for this single-teacher build** | 20–35 days | £18,000–30,000 |

Use the demo as the **statement of work**: every screen above is a line item. If the
buyer only wants a landing page + registration + Teams link, that is the Launch row.

---

## 9. Security checklist before going live

- [ ] `DEMO_MODE=off` — removes the password-free demo login, reset route and guide page
- [ ] `SESSION_SECRET` set, cookies `secure: true` behind HTTPS
- [ ] Rate-limit `/login` and `/register` (e.g. `express-rate-limit`)
- [ ] CSRF protection on state-changing POSTs (`csurf` or SameSite + token)
- [ ] Validate/limit uploads (type allowlist, size, virus scan in production)
- [x] Files stored privately; downloads go through an authenticated `/files/:id` route
  (production: object storage + signed URLs)
- [ ] Passwords hashed with bcrypt/argon2; never log them
- [ ] Postgres backups + point-in-time recovery
- [ ] GDPR: privacy page, data export/delete, recording consent
- [ ] Payment webhooks verified with signatures, idempotent handlers
- [ ] Do not expose tutor/student PII in public catalogue pages

---

## 10. Known demo limitations (say this in the quote)

- JSON store, not a database — single instance only.
- In-memory sessions — restart logs everyone out.
- Local file uploads — not shared across instances.
- No payments — enroll is instant and free.
- Teams links are pasted manually — no Graph API.
- Whiteboard is local, not realtime/collaborative.
- No email/WhatsApp notifications yet.
- Minimal CSRF/rate-limiting — add before production.
- Demo mode is on by default (`DEMO_MODE`); turn it off before handing the app to a real teacher.
- Single teacher by design: public registration is student-only; add multi-tenancy only if the product changes.

Each of these maps to a Phase 2/3 line item, which is exactly how you justify the quote.
# tutor-app
# tutor-app
