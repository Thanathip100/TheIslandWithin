# Island Within — Backend

Express + Socket.IO + **PostgreSQL**

## ความต้องการ

- Node.js 20+
- PostgreSQL 14+ (หรือใช้ Docker)

## เริ่มใช้งานในเครื่อง

1. ติดตั้ง dependencies

   ```bash
   npm install
   ```

2. สตาร์ท PostgreSQL (ตัวอย่างด้วย Docker)

   ```bash
   docker run -d --name island-within-postgres \
     -e POSTGRES_PASSWORD=island_dev_password \
     -e POSTGRES_USER=postgres \
     -e POSTGRES_DB=island_within \
     -p 5432:5432 \
     postgres:16-alpine
   ```

3. สร้าง `.env` จาก `.env.example` แล้วตั้งค่า `DATABASE_URL`

   ```env
   PORT=5000
   DATABASE_URL=postgres://postgres:island_dev_password@localhost:5432/island_within
   ```

4. รันเซิร์ฟเวอร์

   ```bash
   npm run dev
   ```

ตาราง `users`, `sessions`, `results`, `password_resets` จะถูกสร้างอัตโนมัติตอนเริ่มเซิร์ฟเวอร์
(ดู SQL ที่ `src/db/schema.js`)

## ตัวแปรสภาพแวดล้อม

| ตัวแปร | คำอธิบาย |
| --- | --- |
| `PORT` | พอร์ตของเซิร์ฟเวอร์ (ค่าเริ่มต้น 5000) |
| `DATABASE_URL` | PostgreSQL connection string |
| `DATABASE_SSL` | ตั้ง `true` เมื่อฐานข้อมูลบังคับใช้ SSL |
| `PGHOST` / `PGPORT` / `PGUSER` / `PGPASSWORD` / `PGDATABASE` | ใช้แทน `DATABASE_URL` ได้ |
| `CLIENT_ORIGIN` | โดเมนที่อนุญาตให้เรียก API/Socket (คั่นด้วย comma) |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | ค่าเริ่มต้น `smtp.gmail.com` / `465` / `true` (ใช้เมื่อไม่มีช่องทางอื่น) |
| `SMTP_USER` / `SMTP_PASS` | บัญชีผู้ส่งและ App Password (เฉพาะกรณีใช้ SMTP ตรง) |
| `GAS_WEBHOOK_URL` / `GAS_SECRET` | **ใช้อยู่จริง** — Google Apps Script ส่งเมลผ่าน Gmail (ดู `scripts/apps-script-gmail.gs`) |
| `BREVO_API_KEY` | ทางเลือก: Brevo HTTP API (อาจต้องยืนยันเบอร์โทรตอนสร้าง key) |
| `SMTP2GO_API_KEY` | ทางเลือก: SMTP2GO HTTP API ฟรี 1,000 เมล/เดือน |
| `RESEND_API_KEY` | ทางเลือก: ส่งผ่าน Resend HTTP API |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_REFRESH_TOKEN` | ทางเลือก: ส่งผ่าน Gmail API (OAuth) — ขอ token ด้วย `node scripts/gmail-auth.js` |
| `MAIL_FROM` | อีเมลผู้ส่ง (ต้องยืนยันในผู้ให้บริการแล้ว) |
| `MAIL_FROM_NAME` | ชื่อผู้ส่ง (ค่าเริ่มต้น `THE ISLAND WITHIN`) |
| `OTP_SECRET` | ใช้ผสมก่อน hash รหัส OTP (ตั้งให้คงที่) |

> ลำดับการเลือกช่องทางส่ง: `BREVO_API_KEY` → `SMTP2GO_API_KEY` → Gmail API → **Apps Script** → `RESEND_API_KEY` → SMTP
> Railway Free/Hobby **บล็อกพอร์ต SMTP (25/465/587)** จึงต้องส่งผ่าน HTTP (Apps Script / API key)
> ดูช่องทางที่ใช้จริงได้จากฟิลด์ `mail` ใน `GET /api/health`
> ทดสอบส่งจริง: `node scripts/send-test-mail.js you@gmail.com`

## ลืมรหัสผ่าน / OTP

- `POST /api/auth/forgot-password` สร้างรหัส 6 หลัก อายุ 10 นาที ขอใหม่ได้ทุก 60 วินาที
  เก็บเฉพาะ hash ในตาราง `password_resets` (ไม่เก็บรหัสจริง)
- ถ้าตั้งค่าช่องทางส่งเมลแล้ว ระบบจะส่งอีเมลจริง
  ถ้ายังไม่ตั้ง จะตอบ `devOtp` กลับมาให้หน้าเว็บแสดง (เฉพาะโหมดพัฒนา ไม่มีบน production)
- `POST /api/auth/reset-password` ตรวจรหัส (ผิดได้ 5 ครั้ง) แล้วอัปเดตรหัสผ่านและลบรหัสทิ้ง

## หมายเหตุ

- ฐานข้อมูลแบบไฟล์ JSON เดิม (`data/db.json`) ไม่ได้ถูกใช้งานแล้ว เก็บไว้เป็นข้อมูลอ้างอิงเท่านั้น
- ประวัติผลทดสอบเก็บในตาราง `results` โดย `pairs` และ `answers` เป็น `jsonb`
- เมื่อขึ้น production (เช่น Railway) ให้เพิ่ม PostgreSQL service แล้วอ้างอิง `DATABASE_URL`
  ของ service นั้นเข้ามาใน environment ของ backend
