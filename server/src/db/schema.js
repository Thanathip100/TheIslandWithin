const { pool } = require('./pool');

// สร้างตารางทั้งหมดถ้ายังไม่มี (รันอัตโนมัติตอนเซิร์ฟเวอร์เริ่มทำงาน)
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY,
      username text NOT NULL,
      email text NOT NULL,
      display_name text NOT NULL,
      password_hash text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_key
      ON users (lower(email));

    CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower_key
      ON users (lower(username));

    CREATE TABLE IF NOT EXISTS sessions (
      token text PRIMARY KEY,
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE INDEX IF NOT EXISTS sessions_user_id_idx
      ON sessions (user_id);

    CREATE TABLE IF NOT EXISTS results (
      id uuid PRIMARY KEY,
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      result text NOT NULL CHECK (result ~ '^[IENSFTJP]{4}$'),
      pairs jsonb NOT NULL DEFAULT '[]'::jsonb,
      answers jsonb NOT NULL DEFAULT '[]'::jsonb,
      created_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE INDEX IF NOT EXISTS results_user_created_idx
      ON results (user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS password_resets (
      email text PRIMARY KEY,
      code_hash text NOT NULL,
      attempts integer NOT NULL DEFAULT 0,
      expires_at timestamptz NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE INDEX IF NOT EXISTS password_resets_expires_idx
      ON password_resets (expires_at);
  `);
}

module.exports = { initDb };
