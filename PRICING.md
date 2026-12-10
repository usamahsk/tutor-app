# TutorFlow — UK Pricing & Proposal Sheet (2026)

For a **single-teacher 1:1 tutoring business in the UK**. Prices in **GBP, excluding VAT**
(see §8). Two columns: the normal market price and the **acquaintance rate**.

> **Want the pay-as-you-grow version?** See **[QUOTE.md](QUOTE.md)** for the four cumulative
> tiers (website → registrations → notes → whiteboard). This file is the all-in package sheet.

> **Positioning in one line:** a private, own-brand tutoring site that takes registrations,
> schedules 1:1 lessons, shares notes and joins Microsoft Teams — for less per month than
> one hour of tutoring, with no per-student platform fees.

---

## 1. Summary

| | Normal | Acquaintance |
|---|---|---|
| **Build (Launch package)** | £4,500 | **£3,400** |
| **Care plan (monthly)** | £59 | **£49** |
| **Typical add-on** | £700–£2,400 | −25% |
| **Extra changes after launch** | £55/hr | £45/hr |
| **Running cost paid by client** | £6–£16/mo infra | same |

The acquaintance rate is **25% off the build** and **20% off care** — a real discount, but
not free. Section 7 explains why that protects the friendship.

---

## 2. What the client is actually buying

A working product, not a promise. The demo already contains every screen below, so there is
no discovery phase, no design gamble and no prototype invoice:

- Public landing page + catalogue of 1:1 offerings
- Student self-registration and login
- Teacher dashboard: offerings, sessions, students, note counts
- Session scheduling with a pasted Microsoft Teams join link
- Enrollment (student self-enroll or teacher adds by email)
- Notes/articles plus one private file attachment (PDF, slides, worksheet)
- Private authenticated downloads and `.txt` note export
- "Add to calendar" `.ics` invite (Outlook, Google, Apple)
- Optional per-session whiteboard (pen, eraser, colour, size, save PNG)
- Mobile layout verified at 320–430 px and landscape
- Admin/teacher view of every student, enrollment and next session
- Security: hashed passwords, role checks, per-session access control
- Client-review layer: `/guide` walkthrough, teacher ⇄ student switch, data reset

**Deliberately excluded** (quoted separately or left out): multi-tenancy, public tutor
signup, live video hosting, real-time collaborative whiteboard, recurring billing engine.

---

## 3. Development — what makes this build different

Most cheap quotes are a WordPress theme plus a booking plugin. This is a purpose-built
application, and the differences are the reason it can be sold at this price.

| Feature | Why it matters to the tutor |
|---|---|
| **Single-teacher by design** | No multi-tenant complexity, no per-seat pricing, no risk of another tutor seeing their students. Cheaper to build, cheaper to run, simpler to use. |
| **Server-rendered, zero build step** | Five small dependencies, no React/Next toolchain, no bundler, no CI pipeline to maintain. Deploys anywhere Node runs; a £5 VPS is enough. |
| **Private-by-default files** | Uploads are **not** in a public folder. Every download goes through an authenticated route that checks the viewer is the teacher or an enrolled student. Most tutor sites leak worksheet links. |
| **Mobile verified, not guessed** | 14 screens × 6 widths (320, 360, 375, 390, 414, 430) plus landscape and tablet: **84/84 combinations** with no horizontal overflow. Tables become labelled cards on phones instead of clipped columns. |
| **No-JS fallback** | If a student's browser blocks scripts, tables scroll and every core action still works. Progressive enhancement, not a blank page. |
| **Client-review layer** | `/guide` explains the product inside the product; one-click role switch and reset make a sales call smooth. `DEMO_MODE=off` removes all of it for production. |
| **Calendar without integrations** | `.ics` invites work with Outlook, Google and Apple today — no OAuth app, no Microsoft approval queue, no monthly API cost. |
| **Data portability** | The JSON store maps 1:1 onto five Postgres tables (`users`, `offerings`, `sessions`, `enrollments`, `notes`). The tutor can leave with their data; you are not locked in — and neither are they. |
| **Accessibility basics** | Skip link, visible focus states, semantic headings, labelled forms, colour contrast. Helps with the Equality Act 2010 / WCAG 2.2 expectations and makes the site usable for parents. |
| **Whiteboard scoped honestly** | A local canvas for quick diagrams, with Teams' own whiteboard recommended for live drawing. No half-working "realtime" feature to support. |
| **Self-hostable / UK data** | Can run on the tutor's own VPS in London. Their student data stays under their control, which is a genuine selling point under UK GDPR. |

---

## 4. Deployment — what makes this deployment different

| Feature | Why it matters |
|---|---|
| **One command locally, Docker in production** | `npm start` for a demo; `docker compose -f docker-compose.prod.yml up -d --build` for the real site. Same code, no rewrite. |
| **Three deploy targets included** | Render blueprint, Fly.io config and a UK VPS + Caddy setup are already in the repo. No billable "DevOps phase" to get online. |
| **Automatic HTTPS** | Caddy obtains and renews the certificate; no manual renewal, no expired-padlock embarrassment. |
| **Health endpoint** | `/health` for uptime monitoring and host health checks. |
| **Env-driven storage** | `DATA_FILE` and `UPLOAD_DIR` point at a volume, so data survives redeploys on Render, Fly, Railway or Docker. |
| **Two-minute client demo** | Cloudflare quick tunnel gives an HTTPS link with no account, no server and no cost — ideal for the sales call. |
| **No vendor lock-in** | Any Node host works: UK VPS, Render, Fly, Railway, AWS London. Moving hosts is a copy of two folders. |
| **Backup = two paths** | `data/` and `uploads/` are the entire state. A daily `tar` is a complete backup; restore is an untar. |
| **Cheap to run** | £6–16/month all-in for one teacher. No per-student fees, no transaction tax beyond the payment processor. |
| **Provisioning script** | `npm run provision` creates or updates the single teacher account without touching the database by hand. |
| **Demo/live switch** | `DEMO_MODE=off` disables password-free login, reset and the guide in one variable. |

---

## 5. Packages

### Launch — £4,500 (acquaintance **£3,400**)

Everything in §2, deployed and branded for the teacher.

- Installation on a UK VPS or Render, HTTPS, domain connection
- Teacher account provisioned, demo data removed
- Colours, logo and copy adjusted to the teacher's brand
- One 60-minute handover call + the plain-English quick start
- 30 days of bug fixes
- **Timeline:** 5–7 working days

Best for: a solo tutor who wants a professional front door and a simple way to share
Teams links and notes.

### Teach & Collect — £8,500 (acquaintance **£6,400**)

Launch, plus money and reliability.

- **Stripe payments** (UK cards, Apple/Google Pay) with receipts
- Enrollment status: pending → paid → refunded
- **Email reminders** 24 h and 1 h before a session
- **Postgres** instead of the JSON file, with migrations
- Daily off-server backups + restore runbook
- Basic analytics (visits, registrations, enrollments)
- **Timeline:** 12–15 working days

Best for: a tutor taking bookings without chasing bank transfers.

### Studio — £14,000 (acquaintance **£10,500**)

Teach & Collect, plus scale and polish.

- **Microsoft Graph integration** — "Create Teams meeting" button, automatic link + invite
- **WhatsApp reminders** (Business API, per-message cost passed through)
- Weekly recurring / bulk session creation
- Attendance and progress reports (PDF)
- Two tutor seats, shared calendar, student assignment
- Priority support
- **Timeline:** 20–25 working days

Best for: a small tutoring company or a tutor with an assistant.

### Not included in any package

Multi-tenant SaaS, public tutor marketplace, live video hosting, real-time collaborative
whiteboard, native mobile apps, AI grading. These are separate projects and should be
quoted as such.

---

## 6. Add-ons

One-time unless marked monthly. Acquaintance price is 25% off.

| Add-on | Normal | Friend | Effort |
|---|---|---|---|
| Branding & copy polish (logo, colours, landing rewrite) | £900 | £675 | 3–4 d |
| Stripe payments + receipts | £1,800 | £1,350 | 4–5 d |
| Email reminders (24 h / 1 h) | £700 | £525 | 2 d |
| WhatsApp reminders | £1,200 + usage | £900 + usage | 3 d |
| Auto-create Teams meetings (Graph API) | £2,400 + M365 licence | £1,800 + licence | 5–6 d |
| Recurring / bulk session creation | £700 | £525 | 2 d |
| Attendance + progress reports (PDF) | £1,400 | £1,050 | 4 d |
| Parent / guardian accounts | £1,600 | £1,200 | 4 d |
| Second language UI (e.g. Hindi, Arabic) | £1,200 | £900 | 3 d |
| Lesson recording / replay storage | £1,500 + storage | £1,125 + storage | 4 d |
| AI lesson-note generator | £1,800 + usage | £1,350 + usage | 4 d |
| Data migration from Excel / WhatsApp | £600–£1,500 | −25% | 1–3 d |
| Custom domain + business email setup | £250 | £190 | 0.5 d |
| Extra tutor seat (scope change) | £1,200 + £15/mo | £900 + £15/mo | 2 d |

**Usage costs are passed through at cost** (Stripe fees, WhatsApp messages, M365 licences,
storage). Say this up front; it avoids the "why is there another bill?" conversation later.

---

## 7. Care plans & the acquaintance policy

### Care plans

| | Essential | Growth |
|---|---|---|
| Price | **£59/mo** (friend £49) | **£129/mo** (friend £103) |
| Hosting, TLS, domain DNS | ✓ | ✓ |
| Daily backups + restore test | ✓ | ✓ |
| Uptime monitoring + security updates | ✓ | ✓ |
| Content edits | 30 min/mo | 3 h/mo |
| Monthly traffic/registration report | — | ✓ |
| Priority response | 2 working days | Same day |
| Minor feature work | £55/hr | £55/hr, 2 h included |

Annual prepay: **10 months for 12** (two months free). Hourly ad-hoc work: **£55/hr**
(friend £45), minimum 30 minutes.

### The acquaintance rate — and its rules

A 25% discount is generous; free work is not a favour. Put these in writing (a WhatsApp
message is fine) before starting:

1. **Fixed scope.** The packages above are the scope. Anything else is a quoted add-on.
2. **Deposit first.** 50% to start, 50% on handover for Launch; 40/40/20 for larger builds.
3. **Two revision rounds.** Extra rounds at the hourly rate.
4. **30 days of bug fixes**, then the care plan or hourly work. New features are never
   "just a quick change".
5. **Client owns the domain and pays the bills.** Set up the hosting and domain in their
   name. You manage it; they own it.
6. **Source code transfers on final payment.**
7. **No free hosting forever.** Infrastructure is £6–16/month; either they pay it directly
   or it is inside the care plan.
8. **One decision-maker.** Feedback comes from the teacher, not from family and friends.

Why be strict with a friend? Because unclear scope is what actually ruins these
relationships — not the invoice.

---

## 8. Payment, VAT and invoicing

- **Currency:** GBP.
- **Deposit:** 50% before work starts; balance on handover (40/40/20 for Studio).
- **Methods:** UK bank transfer / Wise / Stripe invoice. Avoid PayPal for large sums.
- **VAT:** if you are UK VAT-registered (turnover above £90,000), add 20%. If you invoice
  from outside the UK, UK VAT is generally not charged on a one-off build, but digital
  service place-of-supply rules can be subtle — confirm with an accountant and show the
  basis on the invoice.
- **Invoicing from outside the UK (e.g. from India):** a one-off build invoiced to a UK
  client is generally outside the scope of UK VAT, but keep the contract and payment
  records. If you invoice from India, treat it as an export of services — zero-rated GST
  with an LUT, keep the FIRC/FIRA for the inward remittance, and stay within FEMA rules.
  Receive in GBP via Wise/Payoneer rather than converting twice. Confirm the VAT position
  with an accountant.
- **Late payment:** 7-day terms on the balance; work pauses after 14 days.
- **Refunds:** deposit is non-refundable once build work has started; unused care-plan
  months are not refunded but can be paused once per year.

---

## 9. Why this beats the alternatives (use this in the conversation)

| Option | Cost | Problem |
|---|---|---|
| **Wix / Squarespace + booking plugin** | £15–£40/mo | Generic template, booking only, no private notes, no student accounts, no ownership of the app. |
| **Teachable / Thinkific** | £30–£100/mo + fees | Built for recorded courses, not 1:1 Teams lessons. Transaction fees and per-student limits. |
| **TutorBird / Teachworks** | £20–£60/mo | Practice-management tools; the tutor's brand is invisible, and data sits with the vendor. |
| **MyEdSpace-style marketplace** | commission | The tutor rents an audience instead of owning one. |
| **This build** | £3,400 once + £6–16/mo | Own brand, own domain, own data, no per-student fee, no commission. |

**Payback maths:** at £40/hour, one student who stays for 20 weeks is £800 of revenue.
The Launch package pays for itself with roughly **4–5 retained students** — before counting
the time saved on scheduling, links and worksheets.

---

## 10. Copy-paste quote

> **TutorFlow — 1:1 tutoring website**
>
> A private, own-brand site for your tutoring business: landing page, student registration,
> 1:1 session scheduling, Microsoft Teams links, notes and worksheets with private
> downloads, calendar invites and an optional whiteboard. Works on phones and desktops.
>
> **Build:** £3,400 (normal £4,500) — deployed, branded, teacher account set up, handover
> call, 30 days of fixes. 5–7 working days.
>
> **Care plan:** £49/month (normal £59) — hosting, HTTPS, daily backups, uptime monitoring,
> security updates and 30 minutes of content edits.
>
> **Running costs:** £6–16/month for the server and domain, paid directly by you.
>
> **Payment:** 50% to start, 50% on handover.
>
> **Optional later:** Stripe payments, email/WhatsApp reminders, automatic Teams meeting
> creation, progress reports. Quoted separately so you only pay for what you use.
>
> **You own the domain, the data and the code.**

---

## 11. Scope guardrails (say these out loud)

- Prices are for **one teacher**. A second tutor is a scope change, not a favour.
- **Content is supplied by the client**; writing the whole site is the branding add-on.
- **Two revision rounds** are included; "can we try a different font" after sign-off is hourly.
- **Teams links are pasted manually** in Launch. Automatic creation is the Graph add-on.
- **Payments are not included** in Launch; enrollment is free until Teach & Collect.
- **No live video** is hosted. Teams carries the lesson.
- **No real-time whiteboard** in Launch; Teams has one built in.
- **The demo is not the product.** Demo data is removed and `DEMO_MODE=off` before handover.
- **Support is not unlimited.** 30 days of bug fixes, then the care plan.
