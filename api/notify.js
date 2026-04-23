const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const SIGNUPS_FILE = path.join(__dirname, 'signups.csv');

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', 'https://wywa.net');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  next();
});

app.post('/api/notify', (req, res) => {
  const { email } = req.body || {};

  if (!email || typeof email !== 'string') {
    return res.status(400).json({ error: 'Email required' });
  }

  const clean = email.trim().toLowerCase();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);

  if (!valid) {
    return res.status(400).json({ error: 'Invalid email' });
  }

  // Check for duplicate
  if (fs.existsSync(SIGNUPS_FILE)) {
    const existing = fs.readFileSync(SIGNUPS_FILE, 'utf8');
    if (existing.includes(clean)) {
      return res.status(200).json({ ok: true });
    }
  }

  // Append to CSV
  const line = `${new Date().toISOString()},${clean}\n`;
  fs.appendFileSync(SIGNUPS_FILE, line, 'utf8');

  console.log(`[signup] ${clean}`);
  return res.status(200).json({ ok: true });
});

app.listen(PORT, 'localhost', () => {
  console.log(`wywa-notify running on localhost:${PORT}`);
});
