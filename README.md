# THE ISLAND WITHIN

> เกมผจญภัยบนเกาะเพื่อค้นหาตัวตน (MBTI) ในธีมสมุดบันทึกภาคสนามวาดมือ
> **Explore the Unknown, Discover Your MBTI**

เว็บแอปแบบอินเทอร์แอกทีฟที่พาผู้เล่นเดินทางผ่านเกาะลึกลับแห่งตัวตน ผ่านสถานการณ์ 28 เหตุการณ์ พร้อมวิดีโอประกอบ เลือกคำตอบได้ 2 ทางในแต่ละข้อ (มีเวลาคิด 10 วินาที) แล้วระบบจะคำนวณบุคลิกภาพ MBTI จากผลการตัดสินใจตลอดการเดินทาง รองรับทั้งเล่นคนเดียวและเล่นเป็นห้องสูงสุด 4 คนแบบเรียลไทม์

![หน้าแรกของ THE ISLAND WITHIN](docs/screenshots/home.jpg)

## ลิงก์ที่ใช้งานได้

| ส่วน | URL |
| --- | --- |
| หน้าเว็บ (Demo) | https://island-within.pages.dev |
| Backend API | https://island-within-production.up.railway.app/api/health |

> เว็บจริงและซอร์สโค้ดใน repo นี้อาจไม่ได้อัปเดตพร้อมกันทุกครั้ง (ดูรายละเอียดการ deploy ใน [`DEPLOY.md`](DEPLOY.md))

---

## ฟีเจอร์หลัก

### การเล่นเกม
- **เนื้อเรื่อง 28 เหตุการณ์** แต่ละข้อมีคำถามและตัวเลือก 2 ทางที่สื่อถึงมิติ MBTI คนละด้าน
- **วิดีโอเหตุการณ์ + วิดีโอผลลัพธ์ตามคำตอบ** พร้อมระบบเฟดเข้า/ออกของวิดีโอทุกครั้งที่เริ่ม จบ หรือข้ามคลิป
- **ตัวจับเวลา 10 วินาทีต่อข้อ** ถ้าหมดเวลาจะกลับไปหน้าแรกพร้อมแจ้งเตือนและต้องเริ่มการผจญภัยใหม่
- **หน้าจบเหตุการณ์** แสดงชื่อเหตุการณ์ คำอธิบาย และคำเตือนเรื่องเวลา ก่อนเลือก "ไปตอบเลย" หรือ "ดูใหม่"
- **วิดีโอพรีวิวผลลัพธ์** เล่นเมื่อชี้เมาส์ที่ตัวเลือก (พร้อมเสียง) โดยไม่บังข้อความคำถาม
- **หน้าผลลัพธ์แบบโปสเตอร์** สรุปประเภท MBTI พร้อมภาพคาปิบาร่าประจำตัว บันทึกสรุปตัวตน จุดแข็ง/จุดอ่อน แผนภูมิเรดาร์สัดส่วนแต่ละด้าน สัญญาณการเอาชีวิตรอด และความเข้ากันได้กับประเภทอื่น

### ระบบเสียง
- วิดีโอทุกตัวในเว็บเล่น**พร้อมเสียง** (พื้นหลังหน้าแรก หน้าเข้าสู่ระบบ ห้องรอ โปรไฟล์ บทนำ เหตุการณ์ พรีวิว และผลลัพธ์)
- **ปุ่มลำโพงลอยมุมซ้ายล่างแสดงทุกหน้า** ชี้เมาส์เพื่อปรับความดัง 0–100% หรือคลิกเพื่อปิด/เปิดเสียง
- จำค่าความดังและสถานะปิดเสียงไว้ใน `localStorage`
- วิดีโอพื้นหลังหน้าแรกเล่นแบบ **ping-pong** (ไปข้างหน้า → ย้อนกลับ → วนซ้ำ) ไม่มีรอยตัด
- หากเบราว์เซอร์บล็อกการเล่นอัตโนมัติแบบมีเสียง ระบบจะเล่นภาพแบบเงียบก่อน แล้วเปิดเสียงอัตโนมัติเมื่อผู้ใช้คลิก/แตะครั้งแรก

### บัญชีผู้ใช้และประวัติ
- สมัครสมาชิก / เข้าสู่ระบบ / ออกจากระบบ ด้วย JWT และรหัสผ่านแบบ hash (scrypt)
- **ลืมรหัสผ่านด้วยรหัส OTP 6 หลักทางอีเมลจริง** (อายุ 10 นาที, ขอซ้ำได้ทุก 60 วินาที, จำกัดจำนวนครั้งที่กรอกผิด)
- บันทึกผล MBTI และดูประวัติย้อนหลังพร้อมรายละเอียดแต่ละครั้งได้ในหน้าโปรไฟล์
- อีเมลส่งผ่าน Google Apps Script (Gmail ผ่าน HTTPS) — ไม่มี OTP โชว์บนหน้าจอในโหมด production

### โหมดหลายคน (Multiplayer)
- สร้างห้องได้สูงสุด 4 คน หรือเข้าห้องด้วยรหัส 6 หลัก
- ซิงก์ผู้เล่นในห้องด้วย Socket.IO, แสดงสถานะตอบแล้ว/ทั้งหมด, รอผู้เล่นคนอื่นตอบครบก่อนไปข้อถัดไป
- ส่งผล MBTI ของทุกคนในห้องมาสรุปในหน้าผลลัพธ์ (ผลการสำรวจของลูกเรือร่วมทริป)

### งานภาพและ UX
- ธีม **"Adventure Field Journal"** — กระดาษครีม ปากกาหมึกดำ เงาแข็งแบบสติ๊กเกอร์ ฟอนต์ Bungee / Mali / Mitr
- ตัวอักษรคำถามแบบพิมพ์ทีละตัว (typewriter)
- หน้าเข้าสู่ระบบ / หน้าแรก / โปรไฟล์ / ห้องรอ มีวิดีโอพื้นหลังและภาพประกอบวาดมือ
- รองรับคีย์บอร์ด (Tab/ลูกศร/Escape) และหน้าจอขนาดเล็ก

---

## เทคโนโลยีที่ใช้

| ส่วน | เทคโนโลยี |
| --- | --- |
| Frontend | React 19, Vite 8, Socket.IO Client, Oxlint |
| Backend | Node.js 20+, Express 5, Socket.IO 4 |
| ฐานข้อมูล | PostgreSQL (พัฒนาในเครื่องด้วย Docker, production ใช้ Neon) |
| การยืนยันตัวตน | JWT, scrypt, OTP hash + secret |
| อีเมล | Google Apps Script Web App (Gmail HTTPS) |
| โฮสติ้ง | Cloudflare Pages (frontend), Railway (backend + WebSocket), Neon (database) |

---

## โครงสร้างโปรเจกต์

```text
.
├── client/                      # React + Vite frontend
│   ├── public/
│   │   ├── Photo/               # ภาพคาปิบาร่า 16 บุคลิก (PNG)
│   │   └── videos/              # วิดีโอบทนำ, เหตุการณ์, ผลลัพธ์, พื้นหลัง
│   ├── src/
│   │   ├── components/          # HoverVideo, PingPongVideo, SoundControl, TypewriterText, ResultVisuals, ...
│   │   ├── data/
│   │   │   ├── scenarios.js     # เนื้อหา 28 เหตุการณ์ + ตัวเลือก
│   │   │   └── resultVideos.js  # การจับคู่คำตอบ -> วิดีโอผลลัพธ์
│   │   ├── pages/               # Auth, Home, Lobby, Intro, GameRoom, Result, Profile
│   │   ├── utils/
│   │   │   ├── mbtiCalculator.js
│   │   │   └── videoSound.js    # ระบบเสียงกลาง + ปลดล็อกเสียงอัตโนมัติ
│   │   ├── App.jsx              # state machine ของเกม + timer + socket
│   │   ├── api.js
│   │   └── index.css
│   ├── wrangler.toml            # Cloudflare Pages config
│   └── package.json
├── server/                      # Express + Socket.IO + PostgreSQL
│   ├── src/
│   │   ├── db/                  # pool + schema (สร้างตารางอัตโนมัติ)
│   │   ├── middleware/          # auth
│   │   ├── routes/              # authRoutes, resultRoutes
│   │   ├── sockets/             # gameHandler, roomHandler
│   │   ├── store/               # authStore, passwordResetStore, roomStore
│   │   └── utils/               # mailer, password, generateCode
│   ├── scripts/                 # apps-script-gmail.gs, send-test-mail.js, gmail-auth.js
│   ├── .env.example
│   └── server.js
├── docs/screenshots/
├── DEPLOY.md                    # คู่มือ deploy Cloudflare Pages + Railway + Neon
├── netlify.toml
└── README.md
```

---

## เริ่มรันในเครื่อง

### สิ่งที่ต้องมี
- Node.js 20 ขึ้นไป
- PostgreSQL 14 ขึ้นไป (หรือ Docker)

### 1) ฐานข้อมูล (Docker)

```bash
docker run -d --name island-within-postgres \
  -e POSTGRES_PASSWORD=island_dev_password \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_DB=island_within \
  -p 5432:5432 \
  postgres:16-alpine
```

ตาราง `users`, `sessions`, `results`, `password_resets` ถูกสร้างให้อัตโนมัติเมื่อ backend เริ่มทำงาน

### 2) Backend

```bash
cd server
npm install
copy .env.example .env       # macOS/Linux: cp .env.example .env
npm run dev                  # หรือ npm start
```

ค่าต่ำสุดใน `server/.env` สำหรับพัฒนาในเครื่อง:

```env
PORT=5000
DATABASE_URL=postgres://postgres:island_dev_password@localhost:5432/island_within
```

ถ้าไม่ตั้งค่าอีเมล ระบบจะทำงานในโหมดพัฒนา (แสดง OTP บนหน้าจอเพื่อทดสอบ) — บน production ต้องตั้งค่าอีเมลจริงผ่าน Apps Script (ดู [`DEPLOY.md`](DEPLOY.md) หัวข้อ 2.1)

### 3) Frontend

```bash
cd client
npm install
npm run dev
```

เปิด http://localhost:5173 — ระหว่างพัฒนา frontend จะต่อ backend ที่ `http://localhost:5000` โดยอัตโนมัติ (ดู `client/src/api.js`)
ถ้า backend อยู่คนละที่ ให้สร้าง `client/.env.local` ใส่ `VITE_API_URL=<backend-url>` ก่อน build

### คำสั่งที่มีประโยชน์

| ที่ | คำสั่ง | หน้าที่ |
| --- | --- | --- |
| `client` | `npm run dev` | เปิด Vite dev server |
| `client` | `npm run build` | build production ลง `client/dist` |
| `client` | `npm run lint` | ตรวจโค้ดด้วย Oxlint |
| `client` | `npm run deploy:cf` | build + deploy ขึ้น Cloudflare Pages |
| `server` | `npm run dev` | รัน backend พร้อม nodemon |
| `server` | `npm start` | รัน backend (`node server.js`) |
| `server` | `node scripts/send-test-mail.js you@example.com` | ทดสอบส่งอีเมลผ่านช่องทางที่ตั้งไว้ |

---

## ตัวแปรสภาพแวดล้อมที่สำคัญ

รายการเต็มอยู่ใน [`server/.env.example`](server/.env.example) และ [`server/README.md`](server/README.md)

| ตัวแปร | ใช้ทำอะไร |
| --- | --- |
| `DATABASE_URL` (+ `DATABASE_SSL`) | เชื่อมต่อ PostgreSQL (production ตั้ง SSL) |
| `CLIENT_ORIGIN` | โดเมน frontend ที่อนุญาตให้เรียก API/Socket.IO (คั่นหลายโดเมนด้วย comma) |
| `GAS_WEBHOOK_URL`, `GAS_SECRET`, `MAIL_FROM` | ช่องทางส่งอีเมล OTP ผ่าน Google Apps Script (ใช้จริง) |
| `OTP_SECRET` | สตริงลับสำหรับ hash รหัส OTP |
| `PORT` | พอร์ตของ backend (ค่าเริ่มต้น 5000) |
| `VITE_API_URL` (ฝั่ง client) | URL ของ backend ที่ฝังตอน build frontend |

> **ความปลอดภัย:** ไฟล์ `.env` ถูก ignore ไว้แล้ว และใน repo นี้ไม่มีรหัสผ่าน/คีย์จริง
> สคริปต์ `server/scripts/apps-script-gmail.gs` ใช้ค่า `SECRET` ตัวอย่าง — ให้เปลี่ยนเป็นสตริงสุ่มของคุณเอง แล้วใส่ค่าเดียวกันใน `GAS_SECRET` และอย่า commit ค่าจริงลง git

---

## การ Deploy

สถาปัตยกรรมที่ใช้: **Cloudflare Pages** (frontend + วิดีโอ) → **Railway** (Express + Socket.IO) → **Neon** (PostgreSQL)
ขั้นตอนแบบละเอียดอยู่ใน [`DEPLOY.md`](DEPLOY.md)

```powershell
# ฝั่ง client (ต้องกำหนด VITE_API_URL ก่อน build ทุกครั้ง)
cd client
$env:VITE_API_URL = "https://island-within-production.up.railway.app"
npm.cmd run deploy:cf
```

---

## หมายเหตุ

- วิดีโอและภาพประกอบใน `client/public/` เป็นไฟล์สื่อของโปรเจกต์ (รวมกันประมาณ 600 MB) ทำให้ repo มีขนาดค่อนข้างใหญ่ — ถ้าต้องการ repo แบบเบา ๆ สำหรับส่ง reviewers สามารถดูเว็บ demo ได้โดยไม่ต้อง clone วิดีโอทั้งหมด
- โหมด multiplayer ต้องรัน backend จริงเพื่อให้ Socket.IO ทำงาน (คนละห้องกันผ่านรหัสห้อง 6 หลัก)
- โครงสร้างฐานข้อมูลและ API อธิบายไว้ใน [`server/README.md`](server/README.md)

---

© 2026 THE ISLAND WITHIN — Field Journal of the Inner Self
