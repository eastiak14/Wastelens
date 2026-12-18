import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';

const TOKEN_SECRET = process.env.JWT_SECRET || 'wastelens-ai-auth-secret-2026';
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// Inbuilt Admin Credentials (override anytime in server/.env)
export const INBUILT_ADMIN = {
  name: process.env.ADMIN_NAME || 'System Admin',
  username: (process.env.ADMIN_USERNAME || 'team_wastelens').trim().toLowerCase(),
  email: (process.env.ADMIN_EMAIL || 'admin@wastelens.ai').trim().toLowerCase(),
  password: process.env.ADMIN_PASSWORD || 'dontknow',
};

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function signToken(user) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({
    sub: user.id,
    email: user.email,
    username: user.username,
    name: user.name,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS,
  })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${signature}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, payload, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded.exp || Date.now() > decoded.exp) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function sanitizeUser(row) {
  if (!row) return null;
  const { password_hash, ...safe } = row;
  return safe;
}

export function ensureDefaultUsers(db) {
  const existingAdmin = db.prepare("SELECT * FROM users WHERE role = 'admin' LIMIT 1").get();

  if (!existingAdmin) {
    const adminId = uuidv4();
    db.prepare(`
      INSERT OR IGNORE INTO users (id, name, username, email, password_hash, role, status)
      VALUES (?, ?, ?, ?, ?, 'admin', 'active')
    `).run([
      adminId,
      INBUILT_ADMIN.name,
      INBUILT_ADMIN.username,
      INBUILT_ADMIN.email,
      hashPassword(INBUILT_ADMIN.password),
    ]);
    console.log(`✅ Inbuilt admin ready (${INBUILT_ADMIN.username} / ${INBUILT_ADMIN.email})`);
  } else {
    db.prepare(`
      UPDATE users
      SET name = ?, username = ?, email = ?, password_hash = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run([
      INBUILT_ADMIN.name,
      INBUILT_ADMIN.username,
      INBUILT_ADMIN.email,
      hashPassword(INBUILT_ADMIN.password),
      existingAdmin.id,
    ]);
    console.log(`✅ Inbuilt admin synced (${INBUILT_ADMIN.username} / ${INBUILT_ADMIN.email})`);
  }
}

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  req.user = decoded;
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator access required.' });
  }
  next();
}
