# คู่มือ Deploy — Cloudflare Pages + Railway + Neon

ชุดที่เลือก: หน้าเว็บ/วิดีโออยู่ที่ **Cloudflare Pages**, backend + Socket.IO อยู่ที่ **Railway**,
ฐานข้อมูลอยู่ที่ **Neon** (PostgreSQL)

```
ผู้เล่น → Cloudflare Pages (ฟรี แบนด์วิดท์ไม่จำกัด)
              │  VITE_API_URL
              ▼
        Railway (Express + Socket.IO, $5 เครดิต/เดือน)
              │  DATABASE_URL (+ DATABASE_SSL=true)
              ▼
        Neon (PostgreSQL ฟรี 1 GB, ไม่ต้องผูกบัตร)
```

ลำดับที่ควรทำ: **Neon → Railway → Cloudflare Pages** (backend ต้องมี URL ก่อน frontend จะ build)

---

## สถานะที่ทำแล้ว (15 ธ.ค. 2026)

- [x] **Neon** — โปรเจกต์ `island-within` (Postgres 18.7, Singapore) เชื่อมต่อได้
      ตาราง `users/sessions/results` ถูกสร้างอัตโนมัติแล้ว
- [x] **Railway** — ตั้ง `DATABASE_URL`, `DATABASE_SSL=true`,
      `CLIENT_ORIGIN=https://island-within.netlify.app,https://island-within.pages.dev`
      และ deploy โค้ด PostgreSQL ขึ้นจริงแล้ว
      → `https://island-within-production.up.railway.app/api/health` = `{"status":"ok","db":"ok","mail":"gas"}`
- [x] ทดสอบบน production ผ่าน: สมัคร / login / me / บันทึกผล / ดึงประวัติ / logout / CORS
      (แล้ว `TRUNCATE` เคลียร์ข้อมูลทดสอบออกหมด)
- [x] **Cloudflare Pages** — สร้างโปรเจกต์ `island-within` และ deploy หน้าเว็บแล้ว
      → production: **https://island-within.pages.dev**
- [x] ตรวจหน้าเว็บจริงผ่านเบราว์เซอร์: โหลดหน้าได้, WebSocket ต่อไป Railway ติด,
      สมัครสมาชิก → หน้าแรกแสดงชื่อ → โปรไฟล์ → ออกจากระบบ ผ่านหมด ไม่มี console error
      (ลบผู้ใช้ทดสอบออกจาก Neon แล้ว เหลือ 0 แถว)
- [x] ตรวจ HTTP: SPA fallback (`/deep/link/test` → 200 index.html), แคช `/assets/*` 1 ปี,
      `/videos/*` 7 วัน (รวมวิดีโอตัวละคร), security headers ครบ
- [x] **อีเมล OTP ใช้งานจริงแล้ว** — ส่งจาก `creatihub9@gmail.com` ผ่าน Google Apps Script
      (`mail: "gas"`), ทดสอบยิง magic link จริงแล้วได้ `delivered: true` และไม่มี `devOtp`
      ใน response, ขอซ้ำภายใน 60 วิได้ `429`

### URL ที่ใช้งานได้ตอนนี้

| ส่วน | URL |
| --- | --- |
| หน้าเว็บ | https://island-within.pages.dev |
| Backend | https://island-within-production.up.railway.app (`/api/health`) |
| ฐานข้อมูล | Neon `island-within` (Singapore) |

> หมายเหตุ: `DB_PATH=/data/db.json` และ volume เดิมยังอยู่ ใช้เป็นข้อมูลสำรองได้
> ลบทิ้งได้เมื่อแน่ใจว่าใช้งานจริงได้สักระยะ

---

## 1) Neon — ฐานข้อมูล

1. สมัคร/เข้า https://console.neon.tech แล้วสร้างโปรเจกต์
   - Region: **Asia Pacific (Singapore)** ให้ใกล้ผู้เล่นที่สุด
   - Postgres version: 16 ขึ้นไป
2. คัดลอก **Connection string** (แบบ pooled จะมีคำว่า `-pooler` ใน host) หน้าตาแบบนี้

   ```
   postgresql://USER:PASSWORD@ep-xxxx-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```

3. เก็บไว้ใช้ในขั้นถัดไป — **ไม่ต้องรัน SQL อะไรเลย** เพราะ `server/src/db/schema.js`
   จะสร้างตาราง `users`, `sessions`, `results` ให้เองตอน backend บูต

> หมายเหตุ: Neon free จะ scale to zero เมื่อไม่มีคนใช้ คำขอแรกอาจช้า 2–5 วิ
> แล้วกลับมาเร็วปกติ และข้อมูลไม่ถูกลบ (ต่างจาก Render Postgres ที่ลบหลัง 30 วัน)

---

## 2) Railway — backend

1. เข้าโปรเจกต์เดิมบน Railway → service ของ backend → แท็บ **Variables**
2. เพิ่ม/แก้ค่าเหล่านี้

   | ตัวแปร | ค่า |
   | --- | --- |
   | `DATABASE_URL` | connection string จาก Neon |
   | `DATABASE_SSL` | `true` |
   | `CLIENT_ORIGIN` | `https://island-within.pages.dev` (ใส่หลายโดเมนคั่นด้วย comma ได้) |
   | `GAS_WEBHOOK_URL` | **ใช้อยู่จริง** — URL `/exec` ของ Apps Script (ดูข้อ 2.1) |
   | `GAS_SECRET` | สตริงลับ ต้องตรงกับตัวแปร `SECRET` ในสคริปต์ Apps Script |
   | `MAIL_FROM` | `creatihub9@gmail.com` |
   | `OTP_SECRET` | สตริงสุ่มยาว ๆ ใช้ผสมก่อน hash รหัส OTP |
   | `PORT` | ปล่อยว่าง (Railway ใส่ให้เอง) |

   ทางเลือกอื่นถ้าไม่ใช้ Gmail: `BREVO_API_KEY`, `SMTP2GO_API_KEY`, `RESEND_API_KEY`
   หรือ `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`/`GOOGLE_REFRESH_TOKEN` (Gmail API แบบ OAuth)

   > **สำคัญ: Railway Free/Hobby บล็อกพอร์ต SMTP (25/465/587)** ทำให้ Gmail SMTP ขึ้น
   > `Connection timeout` — ต้องส่งผ่าน HTTP เท่านั้น
   > ลำดับที่ระบบเลือกอัตโนมัติ: `BREVO` → `SMTP2GO` → Gmail API (OAuth) → **Apps Script** → Resend → SMTP
   > ดูช่องทางที่ใช้จริงได้จาก `mail` ใน `/api/health`

### 2.1) อีเมล OTP ด้วย Gmail + Apps Script (ช่องทางที่ใช้อยู่)

ส่งอีเมลจาก `creatihub9@gmail.com` ตรง ๆ ผ่าน HTTPS — ไม่ต้องมีโดเมน ไม่ต้องใช้เบอร์โทร
ไม่ต้องสร้างโปรเจกต์ Google Cloud (บัญชี Gmail ธรรมดาส่งได้ ~100 ฉบับ/วัน)

1. เปิด https://script.google.com (ล็อกอินบัญชี Gmail ที่จะใช้ส่ง) → **New project**
2. วางโค้ดจาก `server/scripts/apps-script-gmail.gs` ทับโค้ดตัวอย่างทั้งไฟล์ → **Save**
3. **Deploy → New deployment → ไอคอนเฟือง → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone** (ต้องเป็น Anyone ไม่งั้น backend เรียกไม่ได้)
   - กด **Deploy** → **Authorize access** → เลือกบัญชี → Advanced → Allow
4. คัดลอก URL ที่ลงท้าย `/exec` → ใส่ Railway
   `railway variable set GAS_WEBHOOK_URL=<url>` และ `GAS_SECRET=<ค่า SECRET ในสคริปต์>`
5. ตรวจว่าใช้งานได้

   ```powershell
   # ตรวจช่องทางที่ backend เลือก
   Invoke-RestMethod https://island-within-production.up.railway.app/api/health
   # ต้องได้ {"status":"ok","db":"ok","mail":"gas"}

   # ทดสอบส่งจริงจากเครื่อง (อ่านค่าจาก server/.env)
   cd server
   node scripts/send-test-mail.js your-mail@gmail.com
   ```

> แก้โค้ดในสคริปต์แล้วต้อง **Deploy → Manage deployments → แก้เป็น New version** ทุกครั้ง
> ไม่งั้น URL เดิมยังรันโค้ดเก่า
> `GAS_SECRET` ต้องไม่หลุดออกสาธารณะ เพราะใครมีทั้ง URL + secret จะส่งเมลผ่าน Gmail นี้ได้

3. **ลบ** `DB_PATH` เดิมออก (ไม่ใช้ไฟล์ JSON แล้ว) และลบ volume `/data` ได้หลังตรวจว่าข้อมูลขึ้นครบ
4. Redeploy แล้วเปิด `https://<railway-domain>/api/health` ต้องได้

   ```json
   { "status": "ok", "db": "ok" }
   ```

   ถ้าได้ `"db": "unavailable"` แปลว่า `DATABASE_URL`/`DATABASE_SSL` ยังไม่ถูก

> ซ่อนความลับ: `DATABASE_URL` มีรหัสผ่าน อย่า commit ลง git (`.env` ถูก ignore อยู่แล้ว)

---

## 3) Cloudflare Pages — หน้าเว็บ

### แบบอัปโหลดตรง (ใช้อยู่ตอนนี้ — ไม่ต้องต่อ Git)

```powershell
cd client
$env:VITE_API_URL = "https://island-within-production.up.railway.app"
npm.cmd run deploy:cf
```

- โปรเจกต์ `island-within` ถูกสร้างไว้แล้ว จึง deploy ทับได้เลย
- ถ้าเครื่องใหม่ยังไม่เคย login: `npx.cmd --yes wrangler@latest login` (เปิดเบราว์เซอร์ให้กด Allow)
- ถ้าต้องสร้างโปรเจกต์ใหม่จริง ๆ ครั้งแรกต้องเติม `--force`
  (`wrangler pages project create island-within --production-branch main --force`)
  เพราะ wrangler เวอร์ชันใหม่จะพยายามไปสร้างเป็น Workers แทน

### แบบต่อ Git repo (auto deploy เมื่อ push)

ตั้งค่าในแดชบอร์ด Cloudflare Pages > Create project > Connect to Git

| ช่อง | ค่า |
| --- | --- |
| Framework preset | `Vite` |
| Root directory | `client` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Environment variable | `NODE_VERSION` = `22` |
| Environment variable | `VITE_API_URL` = `https://<railway-domain>` |

> **สำคัญ:** `VITE_API_URL` ถูกฝังตอน build ถ้าไม่ตั้ง หน้าเว็บจะยิงไป `http://<host>:5000`
> ซึ่งใช้ไม่ได้บน production — ต้องตั้งก่อน build ทุกครั้ง (ทั้งในแดชบอร์ดและในเครื่อง)

> ครั้งแรกจะอัปโหลดทั้งไซต์ (~610 MB ส่วนใหญ่คือวิดีโอ 88 ไฟล์) อาจใช้เวลาหลายนาที
> ครั้งต่อไป wrangler จะอัปโหลดเฉพาะไฟล์ที่เปลี่ยน จึงเร็วมาก

ไฟล์ที่เตรียมไว้ให้แล้ว
- `client/public/_redirects` → SPA fallback (`/* /index.html 200`)
- `client/public/_headers` → แคช `/assets/*` 1 ปี, `/videos/*` 7 วัน (รวมวิดีโอตัวละคร) + security headers
- `client/wrangler.toml` → ระบุ output `dist` สำหรับ `wrangler pages deploy`

---

## 4) ตรวจหลัง deploy

- [ ] `GET /api/health` ตอบ `{"status":"ok","db":"ok"}`
- [ ] สมัครสมาชิกใหม่ → ได้ token → หน้าโปรไฟล์แสดงชื่อถูก
- [ ] ทำแบบทดสอบจบ → ผลถูกบันทึก → เปิดประวัติย้อนหลังได้ (ข้อมูลมาจาก Neon)
- [ ] ลืมรหัสผ่าน → OTP ขึ้นบนหน้าจอ (โหมดทดสอบ) → ตั้งรหัสใหม่ → login ได้
- [ ] เปิดเกม 2 แท็บ/2 เครื่อง → สร้างห้อง/เข้าห้องด้วยรหัสได้ (Socket.IO ผ่าน Railway)
- [ ] วิดีโอคำถามเล่นได้บนมือถือ (ไฟล์ใหญ่สุด 11.3 MB ผ่านลิมิต 25 MiB ของ Pages)
- [ ] รูป capybara 16 แบบขึ้นครบ ไม่มีขอบ dashed โผล่

---

## 5) หมายเหตุ / งานเสริม

- **รูปภาพ:** 16 รูปเป็น 3840×2160 (~2.5 MB/รูป) บนมือถือโหลดช้า
  แนะนำย่อเป็น WebP กว้าง ~1200px (จะเหลือ ~100–200 KB/รูป) ก่อนเปิดใช้จริง
- **`netlify.toml`** ยังอยู่ในโปรเจกต์เป็นค่าอ้างอิงของ Netlify เดิม ไม่มีผลกับ Cloudflare Pages
- **โดเมน:** โดเมนฟรีของ Pages คือ `<project>.pages.dev` ส่วน Railway Free ใช้ได้เฉพาะ
  `*.up.railway.app` (custom domain ต้องอัป Hobby $5/เดือน)
- **CORS:** backend อ่าน `CLIENT_ORIGIN` แบบคั่น comma จึงใส่ทั้ง `pages.dev` และ custom domain ได้พร้อมกัน
- **ค่าใช้จ่าย:** ทั้งสามเจ้าอยู่ในแพลนฟรี ถ้าเกินลิมิตจะหยุดให้บริการชั่วคราว ไม่ตัดเงินอัตโนมัติ

---

## 6) ข้อควรระวังบน Windows / PowerShell

- PowerShell ในเครื่องนี้ปิดการรันสคริปต์ `.ps1` ไว้ → ต้องเรียกไฟล์ `.cmd`
  - `railway` → ใช้ **`railway.cmd`**
  - `npx` → ใช้ **`npx.cmd`** (หรือเรียกผ่าน `npm run ...` ซึ่งใช้ cmd ภายในอยู่แล้ว)
- เวลาตั้ง `DATABASE_URL` ด้วย `railway.cmd variables --set "...?sslmode=require&channel_binding=require"`
  ตัว `&` จะถูก cmd ตัดเป็นคนละคำ → ใส่แค่ `?sslmode=require` พอ (ทดสอบแล้วใช้งานได้)
- ติดตั้ง Railway CLI ใหม่: `npm.cmd i -g @railway/cli`

