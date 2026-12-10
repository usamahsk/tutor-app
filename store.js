/**
 * Tiny JSON store for the demo.
 * In production this is Postgres + Prisma/Drizzle (see README).
 * Kept dependency-free so the demo runs anywhere with `npm start`.
 */
const fs = require('fs');
const path = require('path');

const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'db.json');
let db = null;

function blank() {
  return {
    users: [],
    offerings: [],
    sessions: [],
    enrollments: [],
    notes: [],
    counters: {}
  };
}

function init() {
  if (db) return db;
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  if (fs.existsSync(DATA_FILE)) {
    try {
      db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } catch (err) {
      db = blank();
      save();
    }
  } else {
    db = blank();
    seedIfEmpty();
    save();
  }
  return db;
}

function get() {
  if (!db) init();
  return db;
}

function save() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

function nextId(prefix) {
  const d = get();
  d.counters[prefix] = (d.counters[prefix] || 0) + 1;
  return `${prefix}_${d.counters[prefix]}`;
}

function seedIfEmpty() {
  if (db.users.length) return;
  // Set SEED_DEMO=off for a real handover: start with an empty database and
  // create the teacher with `npm run provision`.
  if (process.env.SEED_DEMO === 'off') return;
  const bcrypt = require('bcryptjs');
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  const tutor = {
    id: nextId('usr'),
    name: 'Ayesha Khan',
    email: 'tutor@demo.com',
    passwordHash: bcrypt.hashSync('password123', 10),
    role: 'tutor',
    bio: 'IGCSE & A-Level maths tutor. 9 years of experience, 1,200+ one-to-one hours.',
    createdAt: now
  };
  const student = {
    id: nextId('usr'),
    name: 'Omar Ali',
    email: 'student@demo.com',
    passwordHash: bcrypt.hashSync('password123', 10),
    role: 'student',
    bio: '',
    createdAt: now
  };
  db.users.push(tutor, student);

  const offering = (o) => ({
    id: nextId('off'),
    tutorId: tutor.id,
    createdAt: now,
    ...o
  });

  const maths = offering({
    title: 'IGCSE Maths — 1:1 Coaching',
    subject: 'Mathematics',
    description:
      'Focused one-to-one sessions built around your syllabus. We fix gaps, drill exam technique and track progress every week.',
    price: 25,
    durationMin: 60,
    level: 'IGCSE / Grade 9–10'
  });
  const english = offering({
    title: 'Spoken English Confidence',
    subject: 'English',
    description:
      'Conversation-first sessions for school, university and interviews. Weekly speaking tasks and personalised corrections.',
    price: 20,
    durationMin: 45,
    level: 'Beginner → Intermediate'
  });
  const physics = offering({
    title: 'A-Level Physics — Paper Practice',
    subject: 'Physics',
    description:
      'Past-paper walkthroughs with the underlying concepts explained from scratch. Best for students targeting A/A*.',
    price: 30,
    durationMin: 60,
    level: 'A-Level'
  });
  db.offerings.push(maths, english, physics);

  const session = (o) => ({
    id: nextId('ses'),
    tutorId: tutor.id,
    createdAt: now,
    whiteboardEnabled: true,
    teamsUrl: 'https://teams.microsoft.com/l/meetup-join/19%3ameeting_demo',
    ...o
  });

  const s1 = session({
    offeringId: maths.id,
    startAt: now + 2 * day + 10 * 60 * 60 * 1000,
    durationMin: 60
  });
  const s2 = session({
    offeringId: maths.id,
    startAt: now + 9 * day + 10 * 60 * 60 * 1000,
    durationMin: 60
  });
  const s3 = session({
    offeringId: english.id,
    startAt: now + 3 * day + 14 * 60 * 60 * 1000,
    durationMin: 45,
    whiteboardEnabled: false
  });
  const s4 = session({
    offeringId: physics.id,
    startAt: now + 5 * day + 16 * 60 * 60 * 1000,
    durationMin: 60
  });
  db.sessions.push(s1, s2, s3, s4);

  db.enrollments.push({
    id: nextId('enr'),
    offeringId: maths.id,
    studentId: student.id,
    status: 'active',
    createdAt: now
  });

  db.notes.push({
    id: nextId('note'),
    sessionId: s1.id,
    tutorId: tutor.id,
    title: 'Week 1 — Algebra cheat sheet',
    body:
      'Bring this to the session.\n\n1. Expand and simplify: (a+b)^2 = a^2 + 2ab + b^2\n2. Factorising: always check for a common factor first.\n3. Quadratic formula: x = (-b ± √(b²-4ac)) / 2a\n4. Show every step — method marks are free marks.\n\nHomework: Exercise 4B, questions 1–12.',
    file: null,
    originalName: null,
    createdAt: now
  });
  db.notes.push({
    id: nextId('note'),
    sessionId: s1.id,
    tutorId: tutor.id,
    title: 'Past paper pack (2019–2023)',
    body: 'Complete the 2022 paper before our next session. We will mark it together.',
    file: null,
    originalName: null,
    createdAt: now
  });
}

/* Restore the original demo data. Used by the client-demo "Reset" button. */
function reset() {
  db = blank();
  seedIfEmpty();
  save();
  return db;
}

module.exports = { init, get, save, nextId, seedIfEmpty, reset, DATA_FILE };
