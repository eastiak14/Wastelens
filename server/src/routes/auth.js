import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/database.js';
import {
  hashPassword,
  verifyPassword,
  signToken,
  sanitizeUser,
  requireAuth,
} from '../services/authService.js';

const router = express.Router();

// POST /api/auth/register
router.post('/register', (req, res) => {
  try {
    const { name, username, email, password } = req.body;
    if (!name?.trim() || !username?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ error: 'Full name, username, email, and password are required.' });
    }

    const cleanUsername = username.trim().toLowerCase();
    if (!/^[a-z0-9_.-]{3,30}$/.test(cleanUsername)) {
      return res.status(400).json({
        error: 'Username must be 3-30 characters (letters, numbers, _, ., - only).'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const db = getDb();

    const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
    if (existingEmail) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const existingUsername = db.prepare('SELECT id FROM users WHERE username = ?').get(cleanUsername);
    if (existingUsername) {
      return res.status(409).json({ error: 'This username is already taken. Please choose another.' });
    }

    const id = uuidv4();
    const passwordHash = hashPassword(password);

    db.prepare(`
      INSERT INTO users (id, name, username, email, password_hash, role, status)
      VALUES (?, ?, ?, ?, ?, 'user', 'active')
    `).run([id, name.trim(), cleanUsername, normalizedEmail, passwordHash]);

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    const token = signToken(user);

    res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login (supports username OR email)
router.post('/login', (req, res) => {
  try {
    const { identifier, email, password, loginAs } = req.body;
    const rawLogin = (identifier || email || '').trim().toLowerCase();

    if (!rawLogin || !password) {
      return res.status(400).json({ error: 'Username/Email and password are required.' });
    }

    const db = getDb();
    const user = db.prepare(
      'SELECT * FROM users WHERE email = ? OR username = ? LIMIT 1'
    ).get(rawLogin, rawLogin);

    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid username/email or password.' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Your account is currently inactive. Contact an administrator.' });
    }

    if (loginAs === 'admin' && user.role !== 'admin') {
      return res.status(403).json({ error: 'This account does not have administrator privileges.' });
    }

    const token = signToken(user);
    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  try {
    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.sub);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
