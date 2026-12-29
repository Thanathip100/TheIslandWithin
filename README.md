<div align="center">

<img src="docs/screenshots/home.jpg" alt="THE ISLAND WITHIN — หน้าแรกของเกม" width="100%">

# THE ISLAND WITHIN

### เกมผจญภัยบนเกาะเพื่อค้นหาตัวตน (MBTI) ในธีมสมุดบันทึกภาคสนามวาดมือ

*Explore the Unknown, Discover Your MBTI*

[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?style=for-the-badge&logo=socketdotio&logoColor=white)](https://socket.io)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)

<br>

[![Live Demo](https://img.shields.io/badge/PLAY_DEMO-island--within.pages.dev-E4572E?style=for-the-badge&labelColor=241F1C)](https://island-within.pages.dev)
[![Backend API](https://img.shields.io/badge/API_HEALTH-Railway-6C4AB6?style=for-the-badge&labelColor=241F1C)](https://island-within-production.up.railway.app/api/health)
[![Deploy Guide](https://img.shields.io/badge/READ-Deploy_Guide-F2B705?style=for-the-badge&labelColor=241F1C)](DEPLOY.md)

</div>

---

## ภาพรวมโปรเจกต์

**THE ISLAND WITHIN** คือเว็บแอปเกมผจญภัยแบบอินเทอร์แอกทีฟที่พาผู้เล่นไปสำรวจเกาะลึกลับเพื่อค้นหาตัวตน ผ่านสถานการณ์ **28 เหตุการณ์** ที่แต่ละข้อมีตัวเลือก **2 ทาง** ซึ่งสะท้อนมิติบุคลิกภาพที่ต่างกัน ผู้เล่นต้องตัดสินใจภายใต้เวลาจำกัด **10 วินาทีต่อข้อ** พร้อมวิดีโอประกอบและเสียงเต็มอารมณ์ เมื่อจบการเดินทาง ระบบจะคำนวณบุคลิกภาพ **MBTI** จากผลการตัดสินใจทั้งหมด และสรุปเป็นรายงานผลฉบับสมบูรณ์พร้อมวิดีโอตัวละครคาปิบาร่าประจำตัวทั้ง 16 ประเภท

รองรับทั้งการเล่นคนเดียว และการเล่นเป็นห้องสูงสุด **4 คนแบบเรียลไทม์** ผ่าน Socket.IO

| 28 สถานการณ์ | 2 ตัวเลือก / ข้อ | 10 วินาที / ข้อ | 16 บุคลิก MBTI | สูงสุด 4 ผู้เล่น / ห้อง |
| :---: | :---: | :---: | :---: | :---: |
| เนื้อเรื่องบนเกาะ | ทุกข้อเปลี่ยนมิติบุคลิกภาพ | นับถอยหลังพร้อมแจ้งเตือน | วิดีโอคาปิบาร่าเฉพาะตัว 16 แบบ | ห้องเล่นหลายคนแบบเรียลไทม์ |

> **ลิงก์ที่ใช้งานได้:** [หน้าเว็บ Demo](https://island-within.pages.dev) · [Backend API](https://island-within-production.up.railway.app/api/health) · [คู่มือ Deploy](DEPLOY.md)
> ซอร์สโค้ดใน repo นี้อาจมีฟีเจอร์ล่าสุดมากกว่าเว็บ Demo ที่ deploy ไว้ก่อนหน้า

---

## ฟีเจอร์เด่น

### เกมและเนื้อหา
- **เนื้อเรื่อง 28 เหตุการณ์** แต่ละข้อมีคำถาม ตัวเลือก 2 ทาง และวิดีโอเหตุการณ์เฉพาะของตัวเอง
- **วิดีโอผลลัพธ์ตามคำตอบ** ทุกตัวเลือกมีคลิปผลของการตัดสินใจของตัวเอง (56 คลิป จาก 28 เหตุการณ์ × 2 ตัวเลือก) เพื่อให้การเล่นแต่ละครั้งมีน้ำหนัก
- **ตัวจับเวลา 10 วินาทีต่อข้อ** นับถอยหลังแบบเรียลไทม์ เปลี่ยนเป็นสีแดงเตือนเมื่อเหลือ 3 วินาที ถ้าหมดเวลาจะกลับไปหน้าแรกพร้อมแจ้งเตือนและต้องเริ่มการผจญภัยใหม่
- **เงื่อนไขของเกมก่อนเริ่มเล่น** แสดงกล่อง "เงื่อนไขของเกม" ในห้องรอผู้เล่นก่อนกดเริ่มการผจญภัย (ตอบได้ข้อละ 10 วินาที ถ้าตอบไม่ทันต้องเริ่มต้นการผจญภัยใหม่จากหน้าแรก)
- **หน้าจบเหตุการณ์** สรุปชื่อเหตุการณ์และคำอธิบาย ให้เลือก "ไปตอบเลย" หรือ "ดูใหม่"
- **หน้าผลลัพธ์แบบโปสเตอร์** แสดงประเภท MBTI, **วิดีโอตัวละครคาปิบาร่าประจำตัว** (เล่นวนซ้ำพร้อมเสียงตามปุ่มลำโพงกลาง), สัดส่วนแต่ละด้านเป็นแผนภูมิเรดาร์, สัญญาณการเอาชีวิตรอดทั้ง 4 คู่มิติ และสรุปผลลูกเรือเมื่อเล่นเป็นห้อง พร้อมคำอธิบายบุคลิกภาพครบทั้ง 16 ประเภท (ชื่อประเภท, ตัวละครคาปิบาร่า, บันทึกสรุปตัวตน, จุดแข็ง/จุดอ่อน, ความเข้ากันได้บนเกาะ และบทบาทในทีม)
- **ประวัติย้อนหลัง** บันทึกผลทุกครั้งลงฐานข้อมูล เปิดดูรายละเอียดย้อนหลังได้จากหน้าโปรไฟล์

### ประสบการณ์วิดีโอและเสียง
- **วิดีโอทุกตัวในเว็บเล่นพร้อมเสียง** ตั้งแต่วิดีโอพื้นหลังหน้าเข้าสู่ระบบ หน้าแรก ห้องรอ โปรไฟล์ บทนำ วิดีโอเหตุการณ์ พรีวิวตัวเลือก ไปจนถึงวิดีโอผลลัพธ์
- **ปุ่มลำโพงกลางแสดงทุกหน้า** ชี้เมาส์เพื่อปรับความดัง 0–100% หรือคลิกเพื่อปิด/เปิดเสียง พร้อมจำค่าไว้ใน `localStorage`
- **วิดีโอพื้นหลังหน้าแรกเล่นวนซ้ำไปข้างหน้าแบบไม่มีรอยต่อ** — ตัดต่อช่วงท้ายของคลิปให้หลอมต่อกับช่วงต้นด้วย FFmpeg crossfade (`xfade` + `acrossfade`) แล้วเล่นวนซ้ำด้วย `loop` ตามปกติ ไม่มีการเล่นย้อนกลับ
- **วิดีโอเฟดเข้า/ออกทุกจังหวะ** ทั้งตอนเริ่มเหตุการณ์ จบ/ข้ามเหตุการณ์ ตอนเริ่มวิดีโอผลลัพธ์ และตอนเปลี่ยนบทนำจากคลิปแรกไปคลิปที่สอง
- **พรีวิวตัวเลือกแบบ hover** ชี้เมาส์ที่ตัวเลือกใด วิดีโอผลลัพธ์ของตัวเลือกนั้นจะเล่นพร้อมเสียงทันที และหยุดทันทีเมื่อเลือกคำตอบเพื่อไม่ให้เสียงซ้อนกับวิดีโอผลลัพธ์
- **รองรับนโยบาย autoplay ของเบราว์เซอร์** ถ้าเสียงอัตโนมัติถูกบล็อก ระบบจะเล่นภาพแบบเงียบก่อน แล้วค่อยเปิดเสียงเองอัตโนมัติเมื่อผู้ใช้คลิก/แตะครั้งแรก

### บัญชีผู้ใช้และความปลอดภัย
- สมัครสมาชิก / เข้าสู่ระบบ / ออกจากระบบ ด้วยโทเคน JWT และรหัสผ่านแบบ hash ด้วย `scrypt` (มี salt ต่อผู้ใช้)
- **ลืมรหัสผ่านด้วยรหัส OTP 6 หลักทางอีเมลจริง** อายุ 10 นาที ขอซ้ำได้ทุก 60 วินาที กรอกผิดได้จำกัดจำนวนครั้ง เก็บเฉพาะค่า hash ของรหัสในฐานข้อมูล
- ส่งอีเมลผ่าน **Google Apps Script Web App** (Gmail ผ่าน HTTPS) เพื่อหลบข้อจำกัดการบล็อกพอร์ต SMTP ของโฮสติ้งฟรี
- บน production ไม่มี OTP แสดงบนหน้าจอ — เฉพาะโหมดพัฒนาในเครื่องที่ยังไม่ตั้งค่าอีเมล

### โหมดหลายคน (Multiplayer)
- สร้างห้องและแชร์รหัส 6 หลักให้เพื่อนเข้าห้องได้สูงสุด 4 คน
- ซิงก์สถานะผู้เล่น สถานะการตอบ และผลลัพธ์ผ่าน Socket.IO
- แสดงจำนวนผู้ตอบแล้ว / ทั้งหมด และรอให้ทุกคนตอบครบก่อนไปข้อถัดไป
- จัดการกรณีผู้เล่นออกจากห้องกลางคัน เพื่อไม่ให้เพื่อนร่วมห้องต้องรอค้าง
- สรุปผลการสำรวจของลูกเรือทุกคนไว้ในหน้าผลลัพธ์

### งานออกแบบและ UX
- ธีม **"Adventure Field Journal"** — กระดาษครีม ปากกาหมึกดำ เงาแข็งแบบสติ๊กเกอร์ ฟอนต์ Bungee / Mali / Mitr และภาพประกอบวาดมือ
- ตัวอักษรคำถามแบบพิมพ์ทีละตัว (typewriter)
- **หน้าแรกเป็นเรื่องเล่าเต็มหน้าจอด้วยวิดีโอพื้นหลัง เรือใบและคาปิบาร่า โดยวางข้อความหลักไว้ฝั่งขวาไม่บังภาพ
- **การ์ดแชร์ผลลัพธ์** — กดปุ่ม "แชร์ผลลัพธ์" เพื่อเปิดการ์ดสรุปผลดีไซน์ธีมสมุดภาคสนาม พร้อมภาพตัวละครคาปิบาร่าจากวิดีโอ ประเภท MBTI บันทึกสรุปตัวตน จุดแข็ง ความเข้ากันได้บนเกาะ บทบาทในทีม และสัดส่วนบุคลิกภาพ บันทึกเป็นไฟล์ PNG ความละเอียด 1080×1620 ได้ทั้งคอมพิวเตอร์และมือถือ (บนอุปกรณ์ที่รองรับมีปุ่มแชร์/บันทึกลงอัลบั้มผ่าน Web Share API)
- รองรับคีย์บอร์ด (Tab / ลูกศร / Escape) และหน้าจอขนาดเล็ก

---

## ภาพหน้าจอ

| วิดีโอเหตุการณ์ + ข้อความคำถาม | หน้าตอบคำถามพร้อมพรีวิวตัวเลือก |
| :---: | :---: |
| ![วิดีโอเหตุการณ์](docs/screenshots/gameplay.jpg) | ![ตัวเลือกคำตอบ](docs/screenshots/choices.jpg) |
| วิดีโอเหตุการณ์เล่นพร้อมเสียง ข้อความพิมพ์ทีละตัว และปุ่มข้ามคลิป | ตัวจับเวลา 10 วินาที และวิดีโอพรีวิวผลลัพธ์เมื่อชี้เมาส์ที่ตัวเลือก |

| วิดีโอผลลัพธ์หลังเลือกคำตอบ | หน้าจบเหตุการณ์ก่อนตอบ |
| :---: | :---: |
| ![วิดีโอผลลัพธ์](docs/screenshots/result-video.jpg) | ![หน้าจบเหตุการณ์](docs/screenshots/scenario-end.jpg) |
| วิดีโอผลของการตัดสินใจพร้อมคำอธิบายตัวเลือกที่เลือก | สรุปชื่อเหตุการณ์ คำอธิบาย และปุ่มไปตอบเลย / ดูใหม่ |

| บทนำก่อนเริ่มการผจญภัย | ห้องรอผู้เล่นหลายคน |
| :---: | :---: |
| ![บทนำ](docs/screenshots/intro.jpg) | ![ห้องรอ](docs/screenshots/lobby.jpg) |
| วิดีโอบทนำ 2 ช่วง เล่นต่อเนื่องพร้อมเฟดเปลี่ยนคลิป | สร้างห้องด้วยรหัส 6 หลัก รองรับสูงสุด 4 คน พร้อมเงื่อนไขของเกมก่อนเริ่มเล่น |

| การ์ดแชร์ผลลัพธ์ (Share Card) |
| :---: |
| <img src="docs/screenshots/share-card.png" alt="การ์ดแชร์ผลลัพธ์ THE ISLAND WITHIN" width="420"> |
| กดปุ่ม "แชร์ผลลัพธ์" เพื่อสร้างการ์ดสรุปผลพร้อมภาพตัวละครคาปิบาร่า แล้วบันทึกเป็นไฟล์ PNG ความละเอียดสูงได้ทั้งคอมพิวเตอร์และมือถือ |

---

## สถาปัตยกรรมระบบ

```mermaid
flowchart LR
    U["ผู้เล่น / เบราว์เซอร์"] -->|HTTPS| CF["Cloudflare Pages<br/>React 19 + Vite 8"]
    CF -->|REST API + Socket.IO| RW["Railway<br/>Express 5 + Socket.IO"]
    RW -->|SQL| DB[("Neon PostgreSQL")]
    RW -->|HTTPS Web App| GAS["Google Apps Script<br/>Gmail"]
    GAS -->|อีเมล OTP| INBOX["กล่องจดหมายผู้ใช้"]
```

- **Frontend** เป็น single-page app เก็บสถานะเกมไว้ใน state machine เดียว (`HOME → LOBBY → INTRO → PLAYING → FINISHED`) และเชื่อมต่อ backend ทั้ง REST API และ WebSocket
- **Backend** ให้บริการ REST API สำหรับบัญชีและผลลัพธ์ และ Socket.IO สำหรับห้องเล่นหลายคน พร้อมสร้างตารางฐานข้อมูลให้อัตโนมัติเมื่อเริ่มทำงาน
- **Static assets** อย่างวิดีโอและภาพประกอบถูกเสิร์ฟจาก Cloudflare Pages โดยตรง ไม่ต้องผ่าน backend

---

## จุดที่น่าสนใจเชิงเทคนิค

- **เสียงสำหรับวิดีโอทุกตัวบนเว็บ** — รวมศูนย์การเล่นวิดีโอไว้ที่ `client/src/utils/videoSound.js` ซึ่งจำค่าปิด/เปิดเสียงและความดัง ปรับวิดีโอทุกตัวที่กำลังเล่นให้ตรงกันทันที และมีกลไกปลดล็อกเสียงอัตโนมัติเมื่อเบราว์เซอร์บล็อก autoplay
- **Seamless loop แบบเล่นไปข้างหน้าอย่างเดียว** — ตัดคลิปช่วงท้ายมาหลอมต่อกับช่วงต้นด้วย FFmpeg (`xfade` + `acrossfade`) ทำให้เฟรมสุดท้ายต่อกับเฟรมแรกได้สนิทเหมือนการเคลื่อนไหวปกติ แล้วเล่นวนซ้ำด้วย `loop` ตามปกติ (ไม่ต้องเล่นย้อนกลับ) ใช้ทั้งวิดีโอพื้นหลังหน้าแรกและวิดีโอพื้นหลังหน้าตั้งชื่อ/Login/Lobby
- **การเปลี่ยนฉากด้วยเฟด** — วิดีโอเหตุการณ์ บทนำ และผลลัพธ์ ใช้ opacity transition ร่วมกับฉากหลังสีเข้ม เพื่อให้การเริ่ม จบ ข้าม หรือเปลี่ยนคลิปดูนุ่มนวล และหน้าคำถามจะถูกซ่อนระหว่างเล่นวิดีโอผลลัพธ์
- **ตัวจับเวลา 10 วินาทีที่ผูกกับสถานะเกม** — timer ทำงานเฉพาะช่วงเลือกคำตอบ (ไม่นับตอนดูวิดีโอหรือเล่นวิดีโอผลลัพธ์) และเมื่อหมดเวลาจะเคลียร์ห้อง (ถ้าอยู่ในห้อง), รีเซ็ตสถานะทั้งหมด แล้วแจ้งเตือนบนหน้าแรก
- **การซิงก์ของห้อง multiplayer** — เซิร์ฟเวอร์เป็นเจ้าของลำดับข้อถัดไป (`next_scenario`) ส่วน client จะรอให้วิดีโอผลลัพธ์เล่นจบก่อนจึงเปลี่ยนข้อ ทำให้ผู้เล่นทุกคนเห็นจังหวะเกมสอดคล้องกัน
- **Share Card ด้วย Canvas API** — วาดการ์ดผลลัพธ์ขนาด 1080×1620 ลง `<canvas>` โดยตรง (ตัดบรรทัดภาษาไทยด้วย `Intl.Segmenter`, รอโหลดฟอนต์และเฟรมวิดีโอก่อนวาด) ทำให้ตัวอย่างในหน้าต่างแชร์ตรงกับไฟล์ PNG ที่บันทึกทุกพิกเซล และ export ด้วย `canvas.toBlob` รองรับทั้งการดาวน์โหลดบนคอมพิวเตอร์และ Web Share API บนมือถือ
- **OTP ทางอีเมลจริงบนโฮสติ้งฟรี** — เนื่องจาก Railway Free/Hobby บล็อกพอร์ต SMTP จึงส่งอีเมลผ่าน Google Apps Script Web App ด้วย HTTPS และผูก secret ระหว่าง backend กับสคริปต์
- **ความปลอดภัยของบัญชี** — รหัสผ่านและ OTP ถูก hash ก่อนเก็บ, โทเคนเซสชันสุ่ม 32 bytes, ตรวจ CORS ตามรายการโดเมนที่อนุญาต และไม่เก็บไฟล์ `.env` ไว้ใน git

---

## เทคโนโลยีที่ใช้

| ส่วน | เทคโนโลยี |
| --- | --- |
| Frontend | React 19, Vite 8, Socket.IO Client, Oxlint |
| Backend | Node.js 20+, Express 5, Socket.IO 4 |
| ฐานข้อมูล | PostgreSQL (พัฒนาในเครื่องด้วย Docker, production ใช้ Neon) |
| การยืนยันตัวตน | JWT, scrypt, OTP hash + secret |
| อีเมล | Google Apps Script Web App (Gmail ผ่าน HTTPS) |
| โฮสติ้ง | Cloudflare Pages (frontend), Railway (backend + WebSocket), Neon (database) |
| เครื่องมือ | Git, FFmpeg (ตัดต่อวิดีโอพื้นหลังแบบ seamless loop), npm, oxlint |

---

## เริ่มต้นใช้งานในเครื่อง

### สิ่งที่ต้องมี
- Node.js 20 ขึ้นไป
- PostgreSQL 14 ขึ้นไป (หรือใช้ Docker)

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

ถ้ายังไม่ตั้งค่าอีเมล ระบบจะทำงานในโหมดพัฒนา (แสดง OTP บนหน้าจอเพื่อทดสอบ) — บน production ต้องตั้งค่าอีเมลจริงผ่าน Apps Script ตามหัวข้อ 2.1 ใน [`DEPLOY.md`](DEPLOY.md)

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

> **ความปลอดภัย:** ไฟล์ `.env` ถูก ignore ไว้แล้ว และใน repo นี้ไม่มีรหัสผ่านหรือคีย์จริง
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

## โครงสร้างโปรเจกต์

<details>
<summary>คลิกเพื่อดูโครงสร้างโฟลเดอร์</summary>

```text
.
├── client/                      # React + Vite frontend
│   ├── public/
│   │   └── videos/              # วิดีโอบทนำ, เหตุการณ์, ผลลัพธ์, พื้นหลัง
│   │       └── characters/      # วิดีโอตัวละครคาปิบาร่า 16 บุคลิก (MP4) + poster
│   ├── src/
│   │   ├── components/          # HoverVideo, ShareCardDialog, SoundControl, TypewriterText, ResultVisuals, ...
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

</details>

---

## สิ่งที่ได้เรียนรู้จากโปรเจกต์นี้

- ออกแบบ state machine ของเกมให้รองรับทั้งโหมดเล่นคนเดียวและหลายคน โดยไม่ให้จังหวะวิดีโอกับลำดับข้อขัดกัน
- แก้ปัญหา autoplay ของเบราว์เซอร์และจัดการเสียงของวิดีโอหลายตัวพร้อมกันอย่างเป็นระบบ
- ทำงานกับสื่อวิดีโอจริง: การตัดต่อคลิปให้เล่นวนซ้ำอย่างไร้รอยต่อ การเล่นต่อเนื่อง และการทำ transition ให้เนียน
- ออกแบบ REST API, WebSocket event และ schema ฐานข้อมูล PostgreSQL สำหรับระบบบัญชีและห้องเล่นเกม
- นำเว็บแอปขึ้น production จริงบน Cloudflare Pages + Railway + Neon พร้อมส่งอีเมล OTP จริง

## แผนพัฒนาต่อ

- ทดลองบีบอัดวิดีโอตัวละครและวิดีโอพื้นหลังเป็น WebM เพื่อให้โหลดเร็วขึ้นบนมือถือ
- เพิ่มเอฟเฟกต์เสียงประกอบและเสียงบรรยากาศ (ambient) ภายในเกม พร้อมระบบแรงก์หรือแชร์ผลลงโซเชียล
- เพิ่มชุดทดสอบอัตโนมัติสำหรับการคำนวณ MBTI และลำดับ event ของ Socket.IO

---

## ติดต่อ

สนใจพูดคุยเรื่องโอกาสฝึกงานด้าน Software Development / Full-stack / Frontend ติดต่อได้ที่

[![GitHub](https://img.shields.io/badge/GitHub-Thanathip100-241F1C?style=flat-square&logo=github&logoColor=white)](https://github.com/Thanathip100)
[![Email](https://img.shields.io/badge/Email-rthanathip14%40gmail.com-E4572E?style=flat-square&logo=gmail&logoColor=white)](mailto:rthanathip14@gmail.com)
[![Live Demo](https://img.shields.io/badge/Live_Demo-island--within.pages.dev-1B998B?style=flat-square&logo=googlechrome&logoColor=white)](https://island-within.pages.dev)

---

<div align="center">

© 2026 THE ISLAND WITHIN — Field Journal of the Inner Self

</div>
