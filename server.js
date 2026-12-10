const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const store = require('./store');

const app = express();
const PORT = process.env.PORT || 3000;
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');

// Client-demo helpers (one-click role switch, reset, guided tour).
// Set DEMO_MODE=off for a real deployment — this disables the password-free demo login.
const DEMO_MODE = process.env.DEMO_MODE !== 'off';

store.init();
fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const safe = file.originalname.replace(/[^\w.\-]+/g, '_').slice(-80);
      cb(null, `${Date.now()}-${safe}`);
    }
  }),
  limits: { fileSize: 15 * 1024 * 1024 }
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000
    }
  })
);

/* ---------- view helpers ---------- */
/* Set TIME_ZONE=Asia/Kolkata for an Indian deployment; leave blank to use
   the server's local timezone (the demo default). */
const TIME_ZONE = process.env.TIME_ZONE || undefined;
app.locals.fmtDate = (ms) =>
  new Date(Number(ms)).toLocaleString('en-GB', {
    ...(TIME_ZONE ? { timeZone: TIME_ZONE } : {}),
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
app.locals.fmtTime = (min) => {
  const m = Number(min) || 0;
  return m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`;
};
/* Set CURRENCY=$ (or "USD") to switch away from pounds. GBP is the default
   because the site is sold into the UK market. */
const CURRENCY = process.env.CURRENCY || '£';
const RUPEES = CURRENCY === '₹' || CURRENCY.toUpperCase() === 'INR';
app.locals.money = (n) => {
  const value = Number(n) || 0;
  if (RUPEES) return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  if (CURRENCY === '£' || CURRENCY.toUpperCase() === 'GBP') {
    return `£${value.toLocaleString('en-GB', {
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
      maximumFractionDigits: 2
    })}`;
  }
  return `${CURRENCY}${value.toFixed(2)}`;
};
app.locals.initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
app.locals.isPast = (ms) => Number(ms) < Date.now();

/* Inline line icons (no icon-font dependency). */
const ICONS = {
  video: '<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 10l5-3v10l-5-3"/>',
  note: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  pen: '<path d="M4 20l4-1L18 9a2.1 2.1 0 0 0-3-3L5 16l-1 4z"/><path d="M13 6l3 3"/>',
  calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  teacher: '<circle cx="12" cy="8" r="3.4"/><path d="M5.5 20c0-3.4 2.9-5.8 6.5-5.8s6.5 2.4 6.5 5.8"/>',
  users: '<circle cx="9" cy="9" r="3"/><path d="M3 20c0-3 2.5-5 6-5s6 2 6 5"/><path d="M16 6.2a3 3 0 0 1 0 5.6"/><path d="M18.5 15.2c1.7.7 2.5 2 2.5 4.3"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4.2l3 1.8"/>',
  paperclip: '<path d="M9 12.5l5.2-5.2a3 3 0 0 1 4.2 4.2L11 19a5 5 0 0 1-7-7l7-7"/>',
  download: '<path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/>',
  board: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 20l2-4M17 20l-2-4"/>'
};
app.locals.icon = (name, cls = '') =>
  `<svg class="ico-svg ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.currentPath = req.path;
  res.locals.query = req.query;
  res.locals.demoMode = DEMO_MODE;
  next();
});

function requireAuth(role) {
  return (req, res, next) => {
    if (!req.session.user) {
      return res.redirect('/login?next=' + encodeURIComponent(req.originalUrl));
    }
    if (role && req.session.user.role !== role) {
      return res.status(403).render('error', {
        title: 'Forbidden',
        message: 'This page is for ' + role + ' accounts only.'
      });
    }
    next();
  };
}

function findOffering(id) {
  return store.get().offerings.find((o) => o.id === id);
}
function findSession(id) {
  return store.get().sessions.find((s) => s.id === id);
}
function offeringSessions(offeringId) {
  return store.get().sessions.filter((s) => s.offeringId === offeringId).sort((a, b) => a.startAt - b.startAt);
}
function enrollmentFor(offeringId, studentId) {
  return store.get().enrollments.find((e) => e.offeringId === offeringId && e.studentId === studentId);
}
function canAccessSession(user, s) {
  if (!user || !s) return false;
  if (s.tutorId === user.id) return true;
  return Boolean(enrollmentFor(s.offeringId, user.id));
}

/* ---------- public ---------- */
app.get('/', (req, res) => {
  const d = store.get();
  const teacher = d.users.find((u) => u.role === 'tutor');
  const offerings = d.offerings.map((o) => ({
    ...o,
    tutor: teacher,
    sessions: offeringSessions(o.id).filter((s) => !app.locals.isPast(s.startAt)).length
  }));

  // If a student is logged in, mark what they are already enrolled in.
  let enrolledIds = [];
  if (res.locals.user && res.locals.user.role === 'student') {
    enrolledIds = d.enrollments
      .filter((e) => e.studentId === res.locals.user.id)
      .map((e) => e.offeringId);
  }

  res.render('landing', {
    title: '1:1 tutoring, simplified',
    offerings,
    teacher,
    enrolledIds,
    stats: {
      offerings: offerings.length,
      students: d.users.filter((u) => u.role === 'student').length,
      sessions: d.sessions.length
    }
  });
});

app.get('/offerings/:id', (req, res) => {
  const d = store.get();
  const offering = findOffering(req.params.id);
  if (!offering) return res.status(404).render('error', { title: 'Not found', message: 'That offering does not exist.' });
  const tutor = d.users.find((u) => u.id === offering.tutorId);
  const sessions = offeringSessions(offering.id);
  const enrolled = res.locals.user ? Boolean(enrollmentFor(offering.id, res.locals.user.id)) : false;
  const isOwner = Boolean(res.locals.user && offering.tutorId === res.locals.user.id);
  const enrolledStudents = d.enrollments
    .filter((e) => e.offeringId === offering.id)
    .map((e) => d.users.find((u) => u.id === e.studentId))
    .filter(Boolean);
  res.render('offering', { title: offering.title, offering, tutor, sessions, enrolled, isOwner, enrolledStudents });
});

/* ---------- auth ---------- */
app.get('/register', (req, res) => {
  if (res.locals.user) return res.redirect('/dashboard');
  res.render('register', { title: 'Create your student account', error: null });
});

app.post('/register', (req, res) => {
  const d = store.get();
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (name.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || password.length < 6) {
    return res.status(400).render('register', {
      title: 'Create your student account',
      error: 'Please enter a name, a valid email and a password of at least 6 characters.'
    });
  }
  if (d.users.some((u) => u.email === email)) {
    return res.status(400).render('register', {
      title: 'Create your student account',
      error: 'That email is already registered. Try logging in.'
    });
  }

  // This deployment is single-teacher: public registration always creates students.
  const user = {
    id: store.nextId('usr'),
    name,
    email,
    passwordHash: bcrypt.hashSync(password, 10),
    role: 'student',
    bio: '',
    createdAt: Date.now()
  };
  d.users.push(user);
  store.save();

  req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  res.redirect('/student');
});

app.get('/login', (req, res) => {
  if (res.locals.user) return res.redirect('/dashboard');
  res.render('login', { title: 'Log in', error: null, next: req.query.next || '' });
});

app.post('/login', (req, res) => {
  const d = store.get();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const user = d.users.find((u) => u.email === email);

  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).render('login', {
      title: 'Log in',
      error: 'Wrong email or password.',
      next: req.body.next || ''
    });
  }
  req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  const next = req.body.next;
  res.redirect(next && next.startsWith('/') ? next : user.role === 'tutor' ? '/tutor' : '/student');
});

app.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

app.get('/dashboard', requireAuth(), (req, res) => {
  res.redirect(req.session.user.role === 'tutor' ? '/tutor' : '/student');
});

/* ---------- client demo: guided tour, one-click roles, reset ---------- */
app.get(['/guide', '/demo'], (req, res) => {
  if (!DEMO_MODE) {
    return res.status(404).render('error', { title: 'Not found', message: 'Page not found.' });
  }
  const d = store.get();
  const teacher = d.users.find((u) => u.role === 'tutor');
  const student = d.users.find((u) => u.role === 'student');
  res.render('guide', {
    title: 'Guided demo',
    teacher,
    student,
    counts: {
      offerings: d.offerings.length,
      sessions: d.sessions.length,
      students: d.users.filter((u) => u.role === 'student').length,
      enrollments: d.enrollments.length
    }
  });
});

app.post('/demo/login/:role', (req, res) => {
  if (!DEMO_MODE) {
    return res.status(404).render('error', { title: 'Not found', message: 'Demo mode is turned off.' });
  }
  const role = req.params.role === 'teacher' ? 'tutor' : req.params.role;
  if (role !== 'tutor' && role !== 'student') {
    return res.status(400).render('error', { title: 'Invalid role', message: 'Choose teacher or student.' });
  }
  const user = store.get().users.find((u) => u.role === role);
  if (!user) {
    return res.status(404).render('error', { title: 'Not found', message: 'No seeded account for this role.' });
  }
  req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  res.redirect(role === 'tutor' ? '/tutor' : '/student');
});

app.post('/demo/reset', (req, res) => {
  if (!DEMO_MODE) {
    return res.status(404).render('error', { title: 'Not found', message: 'Demo mode is turned off.' });
  }
  store.reset();
  fs.rmSync(uploadDir, { recursive: true, force: true });
  fs.mkdirSync(uploadDir, { recursive: true });
  res.redirect('/guide?reset=1');
});

/* ---------- tutor ---------- */
app.get('/tutor', requireAuth('tutor'), (req, res) => {
  const d = store.get();
  const me = req.session.user;
  const offerings = d.offerings
    .filter((o) => o.tutorId === me.id)
    .map((o) => ({
      ...o,
      sessions: offeringSessions(o.id).length,
      students: d.enrollments.filter((e) => e.offeringId === o.id).length
    }));
  const sessions = d.sessions
    .filter((s) => s.tutorId === me.id)
    .sort((a, b) => a.startAt - b.startAt)
    .map((s) => ({
      ...s,
      offering: findOffering(s.offeringId),
      enrolled: d.enrollments.filter((e) => e.offeringId === s.offeringId).length,
      noteCount: d.notes.filter((n) => n.sessionId === s.id).length
    }));

  res.render('tutor-dashboard', {
    title: 'Tutor dashboard',
    offerings,
    sessions,
    totals: {
      offerings: offerings.length,
      students: d.enrollments.filter((e) => offerings.some((o) => o.id === e.offeringId)).length,
      upcoming: sessions.filter((s) => !app.locals.isPast(s.startAt)).length,
      notes: d.notes.filter((n) => n.tutorId === me.id).length
    }
  });
});

app.get('/tutor/students', requireAuth('tutor'), (req, res) => {
  const d = store.get();
  const me = req.session.user;
  const myOfferingIds = new Set(d.offerings.filter((o) => o.tutorId === me.id).map((o) => o.id));

  const students = d.users
    .filter((u) => u.role === 'student')
    .map((u) => {
      const enrollments = d.enrollments
        .filter((e) => e.studentId === u.id && myOfferingIds.has(e.offeringId))
        .map((e) => ({ ...e, offering: findOffering(e.offeringId) }));
      const upcoming = d.sessions
        .filter(
          (s) =>
            myOfferingIds.has(s.offeringId) &&
            enrollments.some((e) => e.offeringId === s.offeringId) &&
            s.startAt >= Date.now()
        )
        .sort((a, b) => a.startAt - b.startAt)[0] || null;
      return { ...u, enrollments, upcoming };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  res.render('tutor-students', {
    title: 'Students',
    students,
    enrolledCount: students.filter((s) => s.enrollments.length).length
  });
});

app.get('/tutor/offerings/new', requireAuth('tutor'), (req, res) => {
  res.render('offering-form', { title: 'New offering', error: null });
});

app.post('/tutor/offerings', requireAuth('tutor'), (req, res) => {
  const d = store.get();
  const title = String(req.body.title || '').trim();
  const subject = String(req.body.subject || '').trim();
  const description = String(req.body.description || '').trim();
  const price = Number(req.body.price);
  const durationMin = Number(req.body.durationMin);
  const level = String(req.body.level || '').trim();

  if (title.length < 3 || subject.length < 2 || !(price >= 0) || !(durationMin >= 15)) {
    return res.status(400).render('offering-form', {
      title: 'New offering',
      error: 'Please fill in a title, subject, price and duration (15 min or more).'
    });
  }

  d.offerings.push({
    id: store.nextId('off'),
    tutorId: req.session.user.id,
    title,
    subject,
    description,
    price,
    durationMin,
    level,
    createdAt: Date.now()
  });
  store.save();
  res.redirect('/tutor');
});

app.get('/tutor/sessions/new', requireAuth('tutor'), (req, res) => {
  const d = store.get();
  const offerings = d.offerings.filter((o) => o.tutorId === req.session.user.id);
  if (!offerings.length) return res.redirect('/tutor/offerings/new');
  res.render('session-form', { title: 'Schedule a session', offerings, error: null, preset: req.query.offering || '' });
});

app.post('/tutor/sessions', requireAuth('tutor'), (req, res) => {
  const d = store.get();
  const offering = findOffering(req.body.offeringId);
  if (!offering || offering.tutorId !== req.session.user.id) {
    return res.status(400).render('error', { title: 'Invalid offering', message: 'Choose one of your own offerings.' });
  }
  const startAt = new Date(req.body.startAt).getTime();
  const teamsUrl = String(req.body.teamsUrl || '').trim();
  if (!startAt || Number.isNaN(startAt) || !/^https?:\/\//.test(teamsUrl)) {
    const offerings = d.offerings.filter((o) => o.tutorId === req.session.user.id);
    return res.status(400).render('session-form', {
      title: 'Schedule a session',
      offerings,
      preset: req.body.offeringId,
      error: 'Enter a valid date/time and a Teams (or other https) meeting link.'
    });
  }

  d.sessions.push({
    id: store.nextId('ses'),
    offeringId: offering.id,
    tutorId: req.session.user.id,
    startAt,
    durationMin: offering.durationMin,
    teamsUrl,
    whiteboardEnabled: req.body.whiteboardEnabled === 'on',
    createdAt: Date.now()
  });
  store.save();
  res.redirect('/tutor');
});

app.get('/tutor/sessions/:id', requireAuth('tutor'), (req, res) => {
  const d = store.get();
  const s = findSession(req.params.id);
  if (!s || s.tutorId !== req.session.user.id) {
    return res.status(404).render('error', { title: 'Not found', message: 'Session not found.' });
  }
  const offering = findOffering(s.offeringId);
  const enrolled = d.enrollments
    .filter((e) => e.offeringId === s.offeringId)
    .map((e) => ({ ...e, student: d.users.find((u) => u.id === e.studentId) }));
  const notes = d.notes.filter((n) => n.sessionId === s.id).sort((a, b) => b.createdAt - a.createdAt);
  const tutor = d.users.find((u) => u.id === s.tutorId);
  res.render('session', { title: 'Session', session: s, offering, enrolled, notes, isTutor: true, tutor });
});

app.post('/tutor/sessions/:id/notes', requireAuth('tutor'), upload.single('file'), (req, res) => {
  const d = store.get();
  const s = findSession(req.params.id);
  if (!s || s.tutorId !== req.session.user.id) {
    return res.status(404).render('error', { title: 'Not found', message: 'Session not found.' });
  }
  const title = String(req.body.title || '').trim() || 'Untitled note';
  const body = String(req.body.body || '').trim();
  if (!body && !req.file) {
    return res.redirect('/tutor/sessions/' + s.id + '?noteError=1');
  }
  d.notes.push({
    id: store.nextId('note'),
    sessionId: s.id,
    tutorId: req.session.user.id,
    title,
    body,
    file: req.file ? req.file.filename : null,
    originalName: req.file ? req.file.originalname : null,
    createdAt: Date.now()
  });
  store.save();
  res.redirect('/tutor/sessions/' + s.id);
});

/* Tutor adds a student to one of their own offerings (offline payment, phone booking, admin). */
app.post('/tutor/offerings/:id/enroll', requireAuth('tutor'), (req, res) => {
  const d = store.get();
  const offering = findOffering(req.params.id);
  if (!offering || offering.tutorId !== req.session.user.id) {
    return res.status(404).render('error', { title: 'Not found', message: 'Offering not found.' });
  }

  const back = String(req.body.back || '/tutor');
  const safeBack = back.startsWith('/') ? back : '/tutor';
  const sep = safeBack.includes('?') ? '&' : '?';
  const email = String(req.body.email || '').trim().toLowerCase();
  const student = d.users.find((u) => u.email === email);

  if (!student) return res.redirect(safeBack + sep + 'enroll=notfound');
  if (student.role !== 'student') return res.redirect(safeBack + sep + 'enroll=notstudent');
  if (enrollmentFor(offering.id, student.id)) return res.redirect(safeBack + sep + 'enroll=exists');

  d.enrollments.push({
    id: store.nextId('enr'),
    offeringId: offering.id,
    studentId: student.id,
    status: 'active',
    addedBy: req.session.user.id,
    createdAt: Date.now()
  });
  store.save();
  res.redirect(safeBack + sep + 'enroll=ok&name=' + encodeURIComponent(student.name));
});

/* ---------- student ---------- */
app.get('/student', requireAuth('student'), (req, res) => {
  const d = store.get();
  const me = req.session.user;
  const myEnrollments = d.enrollments.filter((e) => e.studentId === me.id);

  const myOfferings = myEnrollments
    .map((e) => findOffering(e.offeringId))
    .filter(Boolean)
    .map((o) => ({
      ...o,
      tutor: d.users.find((u) => u.id === o.tutorId),
      sessions: offeringSessions(o.id).map((s) => ({
        ...s,
        noteCount: d.notes.filter((n) => n.sessionId === s.id).length
      }))
    }));

  const myOfferingIds = myOfferings.map((o) => o.id);
  const browse = d.offerings
    .filter((o) => !myOfferingIds.includes(o.id))
    .map((o) => ({ ...o, tutor: d.users.find((u) => u.id === o.tutorId) }));

  res.render('student-dashboard', {
    title: 'Student dashboard',
    myOfferings,
    browse
  });
});

app.post('/offerings/:id/enroll', requireAuth('student'), (req, res) => {
  const d = store.get();
  const offering = findOffering(req.params.id);
  if (!offering) return res.status(404).render('error', { title: 'Not found', message: 'Offering not found.' });
  if (!enrollmentFor(offering.id, req.session.user.id)) {
    d.enrollments.push({
      id: store.nextId('enr'),
      offeringId: offering.id,
      studentId: req.session.user.id,
      status: 'active',
      createdAt: Date.now()
    });
    store.save();
  }
  res.redirect('/student');
});

app.get('/sessions/:id', requireAuth(), (req, res) => {
  const d = store.get();
  const s = findSession(req.params.id);
  if (!s) return res.status(404).render('error', { title: 'Not found', message: 'Session not found.' });
  if (!canAccessSession(req.session.user, s)) {
    return res.status(403).render('error', { title: 'No access', message: 'Enroll in this offering to see the session.' });
  }
  const offering = findOffering(s.offeringId);
  const notes = d.notes.filter((n) => n.sessionId === s.id).sort((a, b) => b.createdAt - a.createdAt);
  const tutor = d.users.find((u) => u.id === s.tutorId);
  res.render('session', {
    title: 'Session',
    session: s,
    offering,
    enrolled: [],
    notes,
    isTutor: req.session.user.role === 'tutor',
    tutor
  });
});

/* ---------- whiteboard (optional) ---------- */
app.get('/sessions/:id/whiteboard', requireAuth(), (req, res) => {
  const s = findSession(req.params.id);
  if (!s) return res.status(404).render('error', { title: 'Not found', message: 'Session not found.' });
  if (!canAccessSession(req.session.user, s)) {
    return res.status(403).render('error', { title: 'No access', message: 'Enroll in this offering to use the whiteboard.' });
  }
  if (!s.whiteboardEnabled) {
    return res.status(403).render('error', {
      title: 'Whiteboard not enabled',
      message: 'The tutor did not enable the whiteboard for this session.'
    });
  }
  const offering = findOffering(s.offeringId);
  res.render('whiteboard', { title: 'Whiteboard', session: s, offering });
});

/* ---------- calendar invite (.ics) ---------- */
function icsStamp(ms) {
  const d = new Date(Number(ms));
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`;
}
function icsText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

app.get('/sessions/:id/calendar.ics', requireAuth(), (req, res) => {
  const s = findSession(req.params.id);
  if (!s) return res.status(404).render('error', { title: 'Not found', message: 'Session not found.' });
  if (!canAccessSession(req.session.user, s)) {
    return res.status(403).render('error', { title: 'No access', message: 'Enroll in this offering to download the invite.' });
  }
  const offering = findOffering(s.offeringId);
  const tutor = store.get().users.find((u) => u.id === s.tutorId);
  const title = `${offering ? offering.title : 'Tutoring session'} — ${tutor ? tutor.name : 'Tutor'}`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TutorFlow//Tutoring Session//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${s.id}@tutorflow`,
    `DTSTAMP:${icsStamp(Date.now())}`,
    `DTSTART:${icsStamp(s.startAt)}`,
    `DTEND:${icsStamp(s.startAt + (s.durationMin || 60) * 60000)}`,
    `SUMMARY:${icsText(title)}`,
    `DESCRIPTION:${icsText('Join on Microsoft Teams: ' + s.teamsUrl)}`,
    `LOCATION:${icsText(s.teamsUrl)}`,
    `URL:${s.teamsUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
    ''
  ];
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="session-${s.id}.ics"`);
  res.send(lines.join('\r\n'));
});

/* ---------- private note downloads ---------- */
app.get('/notes/:id/download', requireAuth(), (req, res) => {
  const d = store.get();
  const note = d.notes.find((n) => n.id === req.params.id);
  if (!note) {
    return res.status(404).render('error', { title: 'Not found', message: 'Note not found.' });
  }
  const s = findSession(note.sessionId);
  if (!s || !canAccessSession(req.session.user, s)) {
    return res.status(403).render('error', { title: 'No access', message: 'Enroll in this offering to download this note.' });
  }
  const base = String(note.title || 'note').replace(/[^\w.\- ]+/g, '_').trim().slice(0, 60) || 'note';
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${base}.txt"`);
  res.send(`${note.title || 'Note'}\n\n${note.body || ''}\n`);
});

/* ---------- private file downloads ---------- */
app.get('/files/:noteId', requireAuth(), (req, res) => {
  const d = store.get();
  const note = d.notes.find((n) => n.id === req.params.noteId);
  if (!note || !note.file) {
    return res.status(404).render('error', { title: 'Not found', message: 'File not found.' });
  }
  const s = findSession(note.sessionId);
  if (!s || !canAccessSession(req.session.user, s)) {
    return res.status(403).render('error', { title: 'No access', message: 'Enroll in this offering to download this file.' });
  }
  const safeName = path.basename(note.file);
  const filePath = path.join(uploadDir, safeName);
  if (!fs.existsSync(filePath)) {
    return res.status(404).render('error', { title: 'Not found', message: 'File is missing on the server.' });
  }
  res.download(filePath, note.originalName || safeName);
});

/* ---------- misc ---------- */
app.get('/health', (req, res) => res.json({ ok: true, uptime: process.uptime() }));

app.use((req, res) => {
  res.status(404).render('error', { title: 'Not found', message: 'Page not found.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (err instanceof multer.MulterError) {
    return res.status(400).render('error', { title: 'Upload failed', message: 'The file is too large (max 15 MB).' });
  }
  res.status(500).render('error', { title: 'Server error', message: 'Something went wrong. Please try again.' });
});

app.listen(PORT, () => {
  console.log(`TutorFlow running on http://localhost:${PORT}`);
  if (DEMO_MODE) {
    console.log('Demo mode ON — /guide, one-click role switch and reset are available.');
    console.log('Demo accounts: tutor@demo.com / password123 and student@demo.com / password123');
  } else {
    console.log('Demo mode OFF — production routes only.');
  }
});
