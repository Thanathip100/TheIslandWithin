const { Pool } = require('pg');

// รองรับทั้ง DATABASE_URL (Railway/ผู้ให้บริการ Postgres) และตัวแปร PG* แยกทีละค่า
// ตั้ง DATABASE_SSL=true เมื่อฐานข้อมูลปลายทางบังคับใช้ SSL (ส่วนใหญ่คือ production)
const connectionString = process.env.DATABASE_URL;
const useSsl =
  process.env.DATABASE_SSL === 'true' ||
  /(?:\?|&)sslmode=require/.test(connectionString || '');

const pool = connectionString
  ? new Pool({
      connectionString,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
      max: Number(process.env.PGPOOL_MAX) || 10
    })
  : new Pool({
      host: process.env.PGHOST || 'localhost',
      port: Number(process.env.PGPORT) || 5432,
      user: process.env.PGUSER || 'postgres',
      password: process.env.PGPASSWORD || '',
      database: process.env.PGDATABASE || 'island_within',
      ssl: useSsl ? { rejectUnauthorized: false } : false,
      max: Number(process.env.PGPOOL_MAX) || 10
    });

pool.on('error', (error) => {
  console.error('PostgreSQL pool error:', error.message);
});

module.exports = { pool };
