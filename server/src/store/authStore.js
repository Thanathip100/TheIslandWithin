const crypto = require('crypto');
const { pool } = require('../db/pool');

// ฐานข้อมูลจริง: PostgreSQL (ตารางถูกสร้างอัตโนมัติจาก src/db/schema.js)

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function toIso(value) {
  if (!value) return value;
  return value instanceof Date ? value.toISOString() : value;
}

function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    displayName: row.display_name,
    passwordHash: row.password_hash,
    createdAt: toIso(row.created_at)
  };
}

function mapResult(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    result: row.result,
    pairs: Array.isArray(row.pairs) ? row.pairs : [],
    answers: Array.isArray(row.answers) ? row.answers : [],
    createdAt: toIso(row.created_at)
  };
}

async function findUserByEmail(email) {
  const { rows } = await pool.query(
    'SELECT * FROM users WHERE lower(email) = lower($1) LIMIT 1',
    [normalizeEmail(email)]
  );
  return mapUser(rows[0]);
}

async function findUserByUsername(username) {
  const { rows } = await pool.query(
    'SELECT * FROM users WHERE lower(username) = lower($1) LIMIT 1',
    [String(username || '').trim()]
  );
  return mapUser(rows[0]);
}

async function findUserById(id) {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id]);
  return mapUser(rows[0]);
}

async function createUser({ username, email, displayName, passwordHash }) {
  const cleanUsername = String(username).trim();
  const user = {
    id: crypto.randomUUID(),
    username: cleanUsername,
    email: normalizeEmail(email),
    displayName: String(displayName || cleanUsername).trim(),
    passwordHash,
    createdAt: new Date().toISOString()
  };

  await pool.query(
    `INSERT INTO users (id, username, email, display_name, password_hash, created_at)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      user.id,
      user.username,
      user.email,
      user.displayName,
      user.passwordHash,
      user.createdAt
    ]
  );

  return user;
}

async function updateUserPassword(userId, passwordHash) {
  const { rowCount } = await pool.query(
    'UPDATE users SET password_hash = $2 WHERE id = $1',
    [userId, passwordHash]
  );
  return rowCount > 0;
}

async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  await pool.query('INSERT INTO sessions (token, user_id) VALUES ($1, $2)', [token, userId]);
  return token;
}

async function getUserByToken(token) {
  if (!token) return null;
  const { rows } = await pool.query(
    `SELECT u.*
       FROM sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.token = $1
      LIMIT 1`,
    [token]
  );
  return mapUser(rows[0]);
}

async function deleteSession(token) {
  await pool.query('DELETE FROM sessions WHERE token = $1', [token]);
}

async function addResult(userId, { result, pairs, answers }) {
  const entry = {
    id: crypto.randomUUID(),
    userId,
    result,
    pairs: Array.isArray(pairs) ? pairs : [],
    answers: Array.isArray(answers) ? answers : []
  };

  const { rows } = await pool.query(
    `INSERT INTO results (id, user_id, result, pairs, answers)
     VALUES ($1, $2, $3, $4::jsonb, $5::jsonb)
     RETURNING *`,
    [
      entry.id,
      entry.userId,
      entry.result,
      JSON.stringify(entry.pairs),
      JSON.stringify(entry.answers)
    ]
  );

  return mapResult(rows[0]);
}

async function getResultsByUser(userId) {
  const { rows } = await pool.query(
    `SELECT *
       FROM results
      WHERE user_id = $1
      ORDER BY created_at DESC`,
    [userId]
  );
  return rows.map(mapResult);
}

function toPublicUser(user) {
  if (!user) return null;
  const { passwordHash, ...publicUser } = user;
  return publicUser;
}

module.exports = {
  findUserByEmail,
  findUserByUsername,
  findUserById,
  createUser,
  updateUserPassword,
  createSession,
  getUserByToken,
  deleteSession,
  addResult,
  getResultsByUser,
  toPublicUser
};
