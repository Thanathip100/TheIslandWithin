/*
 * ทดสอบส่งอีเมลจริงผ่านช่องทางที่ตั้งค่าไว้ใน .env
 * ใช้:  node scripts/send-test-mail.js you@example.com
 *
 * ไม่แตะฐานข้อมูล และไม่ต้องรันเซิร์ฟเวอร์
 */
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { getMailProvider, isMailConfigured, sendTestEmail } = require('../src/utils/mailer');

const to = (process.argv[2] || process.env.TEST_MAIL_TO || '').trim();

(async () => {
  const provider = getMailProvider();
  console.log(`ช่องทางที่เลือก: ${provider} | พร้อมใช้งาน: ${isMailConfigured() ? 'ใช่' : 'ไม่'}`);

  if (!to) {
    console.error('กรุณาระบุอีเมลปลายทาง: node scripts/send-test-mail.js you@example.com');
    process.exitCode = 1;
    return;
  }

  if (!isMailConfigured()) {
    console.error('ยังไม่ได้ตั้งค่าอีเมล — ตรวจ GAS_WEBHOOK_URL / GAS_SECRET หรือคีย์อื่นใน .env');
    process.exitCode = 1;
    return;
  }

  try {
    const result = await sendTestEmail({ to });
    console.log(`ส่งแล้ว -> ${to}`);
    console.log(JSON.stringify(result, null, 2).slice(0, 600));
  } catch (error) {
    console.error(`ส่งไม่สำเร็จ: ${error.message}`);
    process.exitCode = 1;
  }
})();
