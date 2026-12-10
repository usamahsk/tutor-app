#!/usr/bin/env node
/**
 * Provision the single teacher account for this deployment.
 *
 *   npm run provision -- --name "Ayesha Khan" --email "ayesha@example.com" --password "strong-password"
 *
 * If a tutor already exists it is updated in place (keeping the same id and data).
 * Otherwise a new tutor account is created. Run this after the first `npm start`
 * (or before, if the data file does not exist yet).
 */
const store = require('../store');
const bcrypt = require('bcryptjs');

function arg(name) {
  const i = process.argv.indexOf('--' + name);
  return i !== -1 ? process.argv[i + 1] : undefined;
}

const name = String(arg('name') || '').trim();
const email = String(arg('email') || '').trim().toLowerCase();
const password = String(arg('password') || '');

if (!name || name.length < 2) {
  console.error('Missing --name "Full Name"');
  process.exit(1);
}
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('Missing or invalid --email');
  process.exit(1);
}
if (password.length < 8) {
  console.error('Missing --password (minimum 8 characters)');
  process.exit(1);
}

const db = store.init();
const clash = db.users.find((u) => u.email === email && u.role !== 'tutor');
if (clash) {
  console.error(`That email belongs to a ${clash.role} account. Choose another email.`);
  process.exit(1);
}

let tutor = db.users.find((u) => u.role === 'tutor');
if (tutor) {
  tutor.name = name;
  tutor.email = email;
  tutor.passwordHash = bcrypt.hashSync(password, 12);
} else {
  db.users.push({
    id: store.nextId('usr'),
    name,
    email,
    passwordHash: bcrypt.hashSync(password, 12),
    role: 'tutor',
    bio: '',
    createdAt: Date.now()
  });
}
store.save();

console.log(`Teacher account ready: ${name} <${email}>`);
console.log('Log in at /login with the password you just set.');
