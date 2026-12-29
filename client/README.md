# THE ISLAND WITHIN — Client

Frontend ของเว็บแอป **THE ISLAND WITHIN** สร้างด้วย React 19 + Vite 8 และ Socket.IO Client

## เริ่มใช้งาน

```bash
npm install
npm run dev      # เปิดที่ http://localhost:5173
```

ค่าเริ่มต้น frontend จะเรียก backend ที่ `http://<hostname>:5000` โดยอัตโนมัติ
ถ้า backend อยู่คนละ URL ให้สร้าง `.env.local`:

```env
VITE_API_URL=https://your-backend-url
```

> `VITE_API_URL` ถูกฝังตอน build — ต้องตั้งก่อน `npm run build` / `npm run deploy:cf` ทุกครั้งบน production

## คำสั่ง

| คำสั่ง | หน้าที่ |
| --- | --- |
| `npm run dev` | เปิด Vite dev server |
| `npm run build` | build production ลง `dist/` |
| `npm run preview` | preview ไฟล์ที่ build แล้ว |
| `npm run lint` | ตรวจโค้ดด้วย Oxlint |
| `npm run deploy:cf` | build + deploy ขึ้น Cloudflare Pages (`island-within`) |
| `npm run preview:cf` | ทดสอบ Cloudflare Pages ในเครื่อง |

## โครงสร้างที่สำคัญ

- `src/App.jsx` — state machine ของเกม (HOME → LOBBY → INTRO → PLAYING → FINISHED), ตัวจับเวลา 10 วินาที, การเชื่อมต่อ Socket.IO และการบันทึกผล
- `src/pages/` — `Auth`, `Home`, `Lobby`, `Intro`, `GameRoom`, `Result`, `Profile`
- `src/components/` — `HoverVideo`, `ShareCardDialog`, `SoundControl`, `TypewriterText`, `ResultSummary`, `ResultVisuals`
- `src/data/scenarios.js` — เนื้อหา 28 เหตุการณ์และตัวเลือก
- `src/data/resultVideos.js` — จับคู่คำตอบกับวิดีโอผลลัพธ์
- `src/utils/videoSound.js` — ระบบเสียงกลาง (ปิด/เปิดเสียง, ความดัง, ปลดล็อกเสียงอัตโนมัติ)
- `src/utils/mbtiCalculator.js` — คำนวณ MBTI จากคำตอบ
- `public/videos/` (รวม `videos/characters/` วิดีโอตัวละครคาปิบาร่า 16 แบบ + poster) — วิดีโอและภาพประกอบของเกม

ภาพรวมโปรเจกต์และวิธีรันทั้งระบบดูที่ [`../README.md`](../README.md)
