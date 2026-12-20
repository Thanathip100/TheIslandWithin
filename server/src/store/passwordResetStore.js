const crypto = require('crypto');
const { pool } = require('../db/pool');

// เก็บ OTP ไว้ในฐานข้อมูล (ไม่ใช่หน่วยความจำ) เพื่อให้รอดจากการรีสตาร์ท/สเกลหลายอินสแตนซ์
const OTP_SECRET = process.env.OTP_SECRET || 'island-within-otp-secret';

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function hashCode(email, code) {
  return crypto
    .createHash('sha256')
    .update(`${OTP_SECRET}|${normalizeEmail(email)}|${String(code)}`)
    .digest('hex');
}

function matchesCode(record, email, code) {
  if (!record || !record.codeHash) return false;
  const candidate = Buffer.from(hashCode(email, code));
  const stored = Buffer.from(String(record.codeHash));
  return candidate.length === stored.length && crypto.timingSafeEqual(candidate, stored);
}

function mapRow(row) {
  if (!row) return null;
  return {
    email: row.email,
    codeHash: row.code_hash,
    attempts: row.attempts,
    expiresAt: row.expires_at,
    createdAt: row.created_at
  };
}

async function getResetCode(email) {
  const { rows } = await pool.query(
    'SELECT * FROM password_resets WHERE email = $1 LIMIT 1',
    [normalizeEmail(email)]
  );
  return mapRow(rows[0]);
}

async function saveResetCode(email, code, ttlMinutes = 10) {
  const cleanEmail = normalizeEmail(email);
  await pool.query(
    `INSERT INTO password_resets (email, code_hash, attempts, expires_at, created_at)
     VALUES ($1, $2, 0, now() + ($3::int * interval '1 minute'), now())
     ON CONFLICT (email) DO UPDATE
       SET code_hash = EXCLUDED.code_hash,
           attempts = 0,
           expires_at = EXCLUDED.expires_at,
           created_at = now()`,
    [cleanEmail, hashCode(cleanEmail, code), ttlMinutes]
  );
}

async function recordFailedAttempt(email) {
  const { rows } = await pool.query(
    'UPDATE password_resets SET attempts = attempts + 1 WHERE email = $1 RETURNING attempts',
    [normalizeEmail(email)]
  );
  return rows[0] ? rows[0].attempts : 0;
}

async function deleteResetCode(email) {
  await pool.query('DELETE FROM password_resets WHERE email = $1', [normalizeEmail(email)]);
}

module.exports = {
  getResetCode,
  saveResetCode,
  recordFailedAttempt,
  deleteResetCode,
  matchesCode
};
