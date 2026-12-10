# TutorFlow — Run & Handover Guide (UK)

A single-teacher 1:1 tutoring site: landing page, student registration, Teams-linked
sessions, notes/articles, private downloads, calendar invites and an optional whiteboard.

This guide is for **you (the developer)**. Section 10 is a plain-English quick start you
can send to the teacher.

---

## 1. Run it in 60 seconds

Requirements: **Node.js 18+** (tested on 24). No database, no Docker, no build step.

```bash
cd tutor1to1
npm install
npm start
# open http://localhost:3000
```

Demo accounts created automatically on first run:

| Role | Email | Password |
|---|---|---|
| Teacher | `tutor@demo.com` | `password123` |
| Student | `student@demo.com` | `password123` |

Open **http://localhost:3000/guide** for the self-guided client walkthrough.

Use another port if 3000 is taken:

```bash
PORT=3105 npm start
```

With Docker:

```bash
docker compose up --build
```

---

## 2. Real handover (clean install, no demo data)

The demo ships with a fake student, offerings, sessions and notes. For the teacher's real
site, start clean and create their account:

```bash
# 1. stop the app, then remove demo data and uploads
rm -rf data uploads

# 2. create the teacher (this also creates an empty database)
SEED_DEMO=off npm run provision -- \
  --name "Ayesha Khan" \
  --email "ayesha@example.co.uk" \
  --password "a-strong-password"

# 3. run in production mode
DEMO_MODE=off SESSION_SECRET="$(openssl rand -hex 32)" \
TZ=Europe/London npm start
```

Notes:

- `SEED_DEMO=off` matters **only when the database file does not exist**. If the app has
  already started once with the default settings, demo data is already saved — delete
  `data/db.json` first.
- `npm run provision` creates the teacher if none exists, or **updates the existing teacher
  in place** (same id, so offerings and sessions stay linked). Re-run it to change the
  teacher's name, email or password.
- After provisioning, `tutor@demo.com` no longer works — the teacher's own email does.
- The teacher signs in at `/login`; students self-register at `/register`.

### Demo with the real name but keep demo content

Skip `SEED_DEMO=off`:

```bash
npm run provision -- --name "Ayesha Khan" --email "ayesha@example.co.uk" --password "password123"
```

This renames the seeded teacher and keeps all demo offerings, sessions and notes.

---

## 3. Everyday commands

| Task | Command |
|---|---|
| Start | `npm start` |
| Dev with auto-reload | `npm run dev` |
| Create/update teacher | `npm run provision -- --name … --email … --password …` |
| Reset demo data | `curl -X POST http://localhost:3000/demo/reset` (demo mode only) |
| Hard reset | stop app → `rm -rf data uploads` → start |
| Health check | `curl http://localhost:3000/health` |
| Backup | `tar czf backup-$(date +%F).tgz data uploads` |
| Restore | stop app → `tar xzf backup-….tgz` → start |

Uploaded files live in `uploads/`; all records live in `data/db.json`. A backup is those
two paths — nothing else.

---

## 4. Demo mode vs live mode

`DEMO_MODE` defaults to **on**, which enables the client-review layer:

- `/guide` — printable 7-step walkthrough
- demo bar on every page — switch teacher ⇄ student, reset data
- `POST /demo/login/tutor` and `/demo/login/student` — one-click, no password
- `POST /demo/reset` — restores seed data and clears uploads

For a real deployment set **`DEMO_MODE=off`**. The password-free login, reset route and
guide page return 404 and the demo bar disappears. Verify before handover:

```bash
curl -o /dev/null -w "%{http_code}\n" -X POST http://localhost:3000/demo/login/tutor  # 404
curl -o /dev/null -w "%{http_code}\n" http://localhost:3000/guide                      # 404
```

---

## 5. Deploy

The audience is UK, so host in a **London or UK region** — lower latency and a simpler
UK GDPR story.

### Option A — Free tunnel for a client call (2 minutes)

Runs on your laptop. No account needed.

```bash
# terminal 1
npm start

# terminal 2
npx cloudflared tunnel --url http://localhost:3000
```

Send the printed `https://….trycloudflare.com` URL. Closing either terminal kills it and
the URL changes next time — send it at the start of the call.
(`ngrok http 3000` also works but free ngrok adds an interstitial warning page.)

### Option B — Render free tier

`render.yaml` is ready.

1. Push this folder to GitHub.
2. Render → **New → Blueprint** → select the repo.
3. Render runs `npm ci && npm start` and generates `SESSION_SECRET`.
4. In the service settings, pick the **Frankfurt** or **London** region if offered.

Free tier has an **ephemeral filesystem**: data resets on restart/redeploy. Fine for a
walkthrough. For persistence, add a disk at `/data` and set
`DATA_FILE=/data/db.json`, `UPLOAD_DIR=/data/uploads`.

### Option C — UK VPS + Docker + Caddy (recommended for the real site)

A £5–£12/month VPS (Hetzner, DigitalOcean London, Linode London, or a UK host such as
Krystal) is plenty for one teacher.

```bash
# on the server, in this folder
DOMAIN=tutor.example.co.uk \
SESSION_SECRET="$(openssl rand -hex 32)" \
TZ=Europe/London \
DEMO_MODE=off \
docker compose -f docker-compose.prod.yml up -d --build
```

Point an **A record** for the domain at the server, open ports **80/443**, and Caddy
obtains/renews the TLS certificate automatically. Data and uploads live in the
`tutorflow-data` volume.

To change the teacher's password later:

```bash
docker compose -f docker-compose.prod.yml exec app \
  node scripts/create-teacher.js --name "Ayesha Khan" \
  --email "ayesha@example.co.uk" --password "new-strong-password"
```

### Option D — Fly.io

```bash
fly launch --no-deploy            # keep fly.toml, choose a unique app name
fly volumes create tutorflow_data --size 1
fly secrets set SESSION_SECRET="$(openssl rand -hex 32)"
fly deploy
fly open
```

Set `primary_region = "lhr"` (London) in `fly.toml`. It already sets `DATA_FILE`,
`UPLOAD_DIR`, `DEMO_MODE` and a health check.

### Option E — Railway / any container host

Build with the included `Dockerfile`, start with `npm start`, set `SESSION_SECRET`,
attach a volume at `/data`, set `DATA_FILE=/data/db.json` and `UPLOAD_DIR=/data/uploads`,
health check `/health`. Choose an EU/UK region.

### Which one to quote

| Situation | Use | Cost |
|---|---|---|
| Client demo / sales call | Cloudflare tunnel | £0 |
| Demo link that lasts a week | Render free or £5 VPS | £0–5/mo |
| Real teacher, custom domain, backups | UK VPS + Docker + Caddy | £5–12/mo |

---

## 6. Environment variables

| Var | Required | Default | Notes |
|---|---|---|---|
| `SESSION_SECRET` | yes in production | dev value | `openssl rand -hex 32` |
| `DEMO_MODE` | no | `on` | `off` disables demo login/reset/guide |
| `PORT` | no | `3000` | hosts usually inject it |
| `DATA_FILE` | no | `./data/db.json` | point at a volume in production |
| `UPLOAD_DIR` | no | `./uploads` | point at a volume in production |
| `CURRENCY` | no | `£` | `$` / `USD` if ever needed |
| `TIME_ZONE` | no | server local | `Europe/London` for UK display |
| `TZ` | no | system | also set `Europe/London` for logs/backups |
| `SEED_DEMO` | no | on | `off` = empty database on first run |
| `NODE_ENV` | no | — | `production` enables secure cookies + trust proxy |

---

## 7. Post-deploy checklist

- [ ] `DEMO_MODE=off`; confirm `/guide` and `/demo/login/*` return 404
- [ ] `SESSION_SECRET` is long and random
- [ ] Teacher account provisioned with the real name and email
- [ ] Login works over HTTPS; cookie is `Secure`
- [ ] `/health` returns `{ ok: true }`
- [ ] Create one offering, schedule one session, paste a real Teams link
- [ ] Register a test student, enroll, open the session, download a note
- [ ] Upload a file and re-download it as the student; try it logged out (must not work)
- [ ] Domain + HTTPS valid; `www` redirects if needed
- [ ] Backups scheduled (daily `tar` of `data` + `uploads`, kept off-server)
- [ ] Uptime monitor on `/health` (UptimeRobot free)
- [ ] Rate-limit `/login` and `/register` before real traffic
- [ ] Privacy notice + cookie notice (UK GDPR / PECR)
- [ ] ICO registration if the teacher is a data controller (small fee, usually required)

---

## 8. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `EADDRINUSE` | Port busy: `PORT=3105 npm start`, or `lsof -i :3000` |
| `Cannot find module` | Run `npm install` |
| Login fails after provisioning | Demo password no longer valid — use the password you set |
| Everyone logged out after restart | Sessions are in memory; production uses Redis |
| Uploads/notes vanish after redeploy | Ephemeral disk; attach a volume and set `DATA_FILE`/`UPLOAD_DIR` |
| Times look wrong | Set `TIME_ZONE=Europe/London` (and `TZ` for logs) |
| Prices show `$` | Set `CURRENCY=£` and restart |
| Mobile layout looks old | Hard refresh (`Ctrl/Cmd+Shift+R`) — CSS is cached |
| Tunnel URL stopped working | Tunnel process died; restart `cloudflared`, send the new URL |
| Teacher forgot password | Re-run `npm run provision` with the same email and a new password |
| Data looks corrupted | Stop app, restore last backup, or delete `data/db.json` (demo only) |

---

## 9. Running cost (UK, 2026)

| Item | Monthly |
|---|---|
| VPS 2 vCPU / 2–4 GB, London region | £5–12 |
| Domain `.co.uk` / `.com` (annual ÷ 12) | £1–2 |
| TLS certificate (Caddy / Let's Encrypt) | £0 |
| Cloudflare DNS, CDN, basic WAF | £0 |
| Email, up to ~3,000/month (Resend) | £0 |
| Backups (same disk or object storage) | £0–2 |
| **Total infrastructure** | **≈ £6–16** |
| Microsoft 365 Business Basic (only for Graph add-on) | ~£5.40/user |
| Stripe UK cards | 1.5% + 20p per transaction |
| WhatsApp Business messages | per message, approx. £0.01–£0.08 |

---

## 10. Teacher quick start (send this to the client)

**Sign in** at `https://your-site.co.uk/login` with the email and password you were given.

**Add what you teach**

1. **Offerings** → *+ Offering* → subject, title, level, description, price, duration → Save.
2. **Sessions** → *+ Schedule session* → choose the offering, date and time, paste the
   Microsoft Teams join link, tick *Whiteboard* if you want the drawing board → Save.
3. Every enrolled student sees the session and the **Join Teams** button automatically.

**Add students**

- Share `/register` — students create their own login.
- Or open an offering → *Enroll a student* → enter their email (they must have registered).

**Before a lesson**

1. Open the session → **Publish a note** (text and/or a PDF, slide or worksheet attachment).
2. Students see it on their dashboard and can download it.
3. Send the Teams link from the session page if they lose it.

**Useful pages**

- `/tutor` — totals, offerings, all sessions, note counts
- `/tutor/students` — every student, their enrollments and next session
- `/guide` — the walkthrough, printable (demo mode only)

**Good to know**

- Public sign-up always creates a **student**; nobody can register as a teacher.
- Files are private — only you and enrolled students can open them.
- Add to calendar downloads an `.ics` invite for Outlook, Google Calendar or Apple Calendar.
- The whiteboard is a simple local board. For real-time drawing during a lesson, use the
  whiteboard built into Microsoft Teams.
- All times are shown in UK time.
