const express = require('express');
const crypto = require('crypto');
const {
  createUser,
  findUserByEmail,
  findUserByUsername,
  updateUserPassword,
  createSession,
  deleteSession,
  toPublicUser
} = require('../store/authStore');
const { hashPassword, verifyPassword } = require('../utils/password');
const { authRequired } = require('../middleware/auth');
const { isMailConfigured, getMailProvider, sendOtpEmail } = require('../utils/mailer');
const {
  getResetCode,
  saveResetCode,
  recordFailedAttempt,
  deleteResetCode,
  matchesCode
} = require('../store/passwordResetStore');

const router = express.Router();

// OTP เก็บในตาราง password_resets (หมดอายุ 10 นาที, ขอใหม่ได้ทุก 60 วินาที)
const OTP_TTL_MINUTES = 10;
const OTP_COOLDOWN_SECONDS = 60;
const MAX_OTP_ATTEMPTS = 5;

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

// u***@example.com
function maskEmail(email) {
  const clean = String(email || '').trim();
  const at = clean.indexOf('@');
  if (at < 1) return clean;
  const local = clean.slice(0, at);
  const domain = clean.slice(at + 1);
  return `${local.slice(0, 1)}${'*'.repeat(Math.max(2, local.length - 1))}@${domain}`;
}

// 1. สมัครสมาชิก
router.post('/register', async (req, res) => {
  const { username, email, password, displayName } = req.body || {};

  const cleanUsername = String(username || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanDisplayName = String(displayName || '').trim() || cleanUsername;

  if (cleanUsername.length < 3) {
    return res.status(400).json({ message: 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร' });
  }
  if (!/^[a-zA-Z0-9_.]+$/.test(cleanUsername)) {
    return res.status(400).json({ message: 'ชื่อผู้ใช้ใช้ได้เฉพาะ a-z, 0-9, _ และ .' });
  }
  if (!isValidEmail(cleanEmail)) {
    return res.status(400).json({ message: 'รูปแบบอีเมลไม่ถูกต้อง' });
  }
  if (String(password || '').length < 6) {
    return res.status(400).json({ message: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' });
  }
  if (await findUserByUsername(cleanUsername)) {
    return res.status(409).json({ message: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว' });
  }
  if (await findUserByEmail(cleanEmail)) {
    return res.status(409).json({ message: 'อีเมลนี้ถูกใช้งานแล้ว' });
  }

  let user;
  try {
    user = await createUser({
      username: cleanUsername,
      email: cleanEmail,
      displayName: cleanDisplayName,
      passwordHash: hashPassword(password)
    });
  } catch (error) {
    // กันกรณีสองคำขอสมัครพร้อมกันแล้วชน unique index
    if (error.code === '23505') {
      return res.status(409).json({ message: 'ชื่อผู้ใช้หรืออีเมลนี้ถูกใช้งานแล้ว' });
    }
    throw error;
  }

  const token = await createSession(user.id);
  res.status(201).json({ token, user: toPublicUser(user) });
});

// 2. เข้าสู่ระบบ (รับได้ทั้งชื่อผู้ใช้และอีเมล)
router.post('/login', async (req, res) => {
  const { identifier, password } = req.body || {};
  const cleanIdentifier = String(identifier || '').trim();

  const user = cleanIdentifier.includes('@')
    ? await findUserByEmail(cleanIdentifier)
    : (await findUserByUsername(cleanIdentifier)) || (await findUserByEmail(cleanIdentifier));

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ message: 'ชื่อผู้ใช้/อีเมล หรือรหัสผ่านไม่ถูกต้อง' });
  }

  const token = await createSession(user.id);
  res.json({ token, user: toPublicUser(user) });
});

// 3. ตรวจสอบสถานะล็อกอิน
router.get('/me', authRequired, (req, res) => {
  res.json({ user: toPublicUser(req.user) });
});

// 4. ออกจากระบบ
router.post('/logout', authRequired, async (req, res) => {
  await deleteSession(req.token);
  res.json({ message: 'ออกจากระบบแล้ว' });
});

// 5. ลืมรหัสผ่าน -> ขอ OTP ทางอีเมล
router.post('/forgot-password', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();

  if (!isValidEmail(email)) {
    return res.status(400).json({ message: 'รูปแบบอีเมลไม่ถูกต้อง' });
  }

  const user = await findUserByEmail(email);
  if (!user) {
    return res.status(404).json({ message: 'ไม่พบอีเมลนี้ในระบบ' });
  }

  // กันการกดขอรหัสถี่เกินไป
  const existing = await getResetCode(email);
  if (existing) {
    const elapsed = (Date.now() - new Date(existing.createdAt).getTime()) / 1000;
    if (elapsed < OTP_COOLDOWN_SECONDS) {
      const waitSeconds = Math.max(1, Math.ceil(OTP_COOLDOWN_SECONDS - elapsed));
      return res.status(429).json({
        message: `กรุณารออีก ${waitSeconds} วินาทีก่อนขอรหัสใหม่`,
        retryAfter: waitSeconds
      });
    }
  }

  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  await saveResetCode(email, code, OTP_TTL_MINUTES);

  if (!isMailConfigured()) {
    // ยังไม่ได้ตั้งค่า SMTP: แสดงรหัสบนหน้าจอเหมือนเดิม (โหมดพัฒนา)
    console.log(`[OTP] รหัสสำหรับ ${email} คือ ${code} (หมดอายุ ${OTP_TTL_MINUTES} นาที)`);
    return res.json({
      message: 'สร้างรหัส OTP แล้ว (โหมดทดสอบ: แสดงรหัสบนหน้าจอ)',
      devOtp: code,
      expiresIn: OTP_TTL_MINUTES * 60,
      delivered: false
    });
  }

  try {
    await sendOtpEmail({
      to: user.email,
      code,
      expiresMinutes: OTP_TTL_MINUTES,
      displayName: user.displayName
    });
  } catch (error) {
    console.error(`ส่งอีเมล OTP ไม่สำเร็จ (${getMailProvider()}):`, error.message);
    // ลบรหัสที่สร้างไว้ เพื่อให้กดขอใหม่ได้ทันทีโดยไม่ติดคูลดาวน์
    await deleteResetCode(email);
    return res.status(502).json({
      message: 'ระบบส่งอีเมลขัดข้อง กรุณาลองใหม่อีกครั้ง หรือติดต่อผู้ดูแลระบบ'
    });
  }

  res.json({
    message: `ส่งรหัส OTP ไปที่ ${maskEmail(user.email)} แล้ว (ตรวจกล่องจดหมายหรืออีเมลขยะ)`,
    expiresIn: OTP_TTL_MINUTES * 60,
    delivered: true
  });
});

// 6. ตั้งรหัสผ่านใหม่ด้วย OTP
router.post('/reset-password', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const otp = String(req.body?.otp || '').trim();
  const newPassword = String(req.body?.newPassword || '');

  const user = await findUserByEmail(email);
  if (!user) {
    return res.status(404).json({ message: 'ไม่พบอีเมลนี้ในระบบ' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร' });
  }

  const record = await getResetCode(email);
  if (!record) {
    return res.status(400).json({ message: 'กรุณาขอรหัส OTP ก่อน' });
  }
  if (Date.now() > new Date(record.expiresAt).getTime()) {
    await deleteResetCode(email);
    return res.status(400).json({ message: 'รหัส OTP หมดอายุแล้ว กรุณาขอใหม่' });
  }
  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    await deleteResetCode(email);
    return res.status(429).json({ message: 'กรอกรหัสผิดหลายครั้ง กรุณาขอ OTP ใหม่' });
  }
  if (!matchesCode(record, email, otp)) {
    await recordFailedAttempt(email);
    return res.status(400).json({ message: 'รหัส OTP ไม่ถูกต้อง' });
  }

  await updateUserPassword(user.id, hashPassword(newPassword));
  await deleteResetCode(email);

  res.json({ message: 'ตั้งรหัสผ่านใหม่สำเร็จ กรุณาเข้าสู่ระบบ' });
});

module.exports = router;
