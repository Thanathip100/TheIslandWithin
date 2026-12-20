const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const registerRoomHandlers = require('./src/sockets/roomHandler');
const registerGameHandlers = require('./src/sockets/gameHandler');
const authRoutes = require('./src/routes/authRoutes');
const resultRoutes = require('./src/routes/resultRoutes');
const { initDb } = require('./src/db/schema');
const { pool } = require('./src/db/pool');
const { getMailProvider } = require('./src/utils/mailer');

const app = express();

// อนุญาตเฉพาะโดเมนหน้าเว็บที่กำหนดผ่าน CLIENT_ORIGIN (คั่นหลายโดเมนด้วย comma)
// ถ้าไม่ตั้งค่า จะเปิดรับทุก origin (สะดวกตอนพัฒนา)
const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins.length > 0 ? allowedOrigins : true }));
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'ok', mail: getMailProvider() });
  } catch (error) {
    console.error('Health check ล้มเหลว:', error.message);
    res.status(503).json({ status: 'error', db: 'unavailable', mail: getMailProvider() });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/results', resultRoutes);

// แปลง error ที่ไม่ได้จัดการให้เป็น JSON แทนหน้า HTML ของ Express
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  if (res.headersSent) return next(error);
  res.status(500).json({ message: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์' });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: allowedOrigins.length > 0 ? allowedOrigins : '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  // แยกการจัดการ Socket ออกเป็นโมดูล
  registerRoomHandlers(io, socket);
  registerGameHandlers(io, socket);
});

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  await initDb();
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT} (PostgreSQL)`);
  });
}

start().catch((error) => {
  console.error('เริ่มเซิร์ฟเวอร์ไม่สำเร็จ:', error);
  process.exit(1);
});

async function shutdown(signal) {
  console.log(`ได้รับ ${signal} กำลังปิดเซิร์ฟเวอร์...`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
