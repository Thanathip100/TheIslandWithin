/**
 * วาด "การ์ดแชร์ผลลัพธ์" ลงบน <canvas> ขนาด 1080 × 1560 px
 * แล้ว export เป็น PNG ได้เลย จึงแสดงผลตรงกันทุกอุปกรณ์ (WYSIWYG)
 *
 * ธีม: สมุดบันทึกภาคสนามวาดมือ (กระดาษครีม ปากกาหมึกดำ เงาแข็งแบบสติ๊กเกอร์)
 * ข้อมูล: ประเภท MBTI, ตัวละครคาปิบาร่า, บันทึกสรุปตัวตน, คีย์เวิร์ด,
 * จุดแข็ง, ความเข้ากันได้บนเกาะ, บทบาทในทีม และสัดส่วนบุคลิกภาพ 4 ด้าน
 */
import { getMbtiTypeInfo } from '../data/mbtiTypes';

export const SHARE_CARD_WIDTH = 1080;
export const SHARE_CARD_HEIGHT = 1620;

// ฟอนต์ที่ต้องโหลดก่อนวาดลง canvas (ตรงกับที่เว็บใช้)
export const SHARE_CARD_FONTS = [
  '400 48px Bungee',
  '500 24px Mali',
  '600 21px Mali',
  '700 22px Mali',
  '700 20px Mitr'
];

const C = {
  ink: '#241f1c',
  ink2: '#6a5f55',
  paper: '#fbf1dc',
  white: '#fffdf6',
  coral: '#e4572e',
  coralDeep: '#b8431d',
  yellow: '#f2b705',
  mintDeep: '#0f766e',
  green: '#2f6b45',
  greenBg: '#eaf6ec',
  greenLine: '#7fbf93',
  blue: '#2b6f8f',
  blueBg: '#e9f2fb',
  blueLine: '#b9d3ee',
  coralBar: '#cf5b45',
  yellowBg: '#fff4d6',
  yellowLine: '#e2b64f',
  chipBg: '#fff3d6',
  chipLine: '#e3cda9'
};

const FONT_DISPLAY = '"Bungee", "Mali", "Trebuchet MS", sans-serif';
const FONT_BODY = '"Mali", "Mitr", "Trebuchet MS", sans-serif';
const FONT_LABEL = '"Mitr", "Mali", "Trebuchet MS", sans-serif';

const PAIR_LABELS = {
  'I-E': 'พลังงาน',
  'S-N': 'การรับรู้',
  'T-F': 'การตัดสินใจ',
  'J-P': 'รูปแบบการใช้ชีวิต'
};

/* ------------------------------------------------------------
 * Helper: รูปทรง
 * ------------------------------------------------------------ */
function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRoundRect(ctx, x, y, w, h, r, color) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

/** การ์ด/แผงแบบสมุดภาคสนาม: เงาแข็งเยื้อง + เส้นขอบหมึก */
function drawPanel(ctx, x, y, w, h, options = {}) {
  const {
    fill,
    stroke = C.ink,
    lineWidth = 4,
    radius = 22,
    shadow = 7,
    dash = null
  } = options;

  if (shadow) {
    fillRoundRect(ctx, x + shadow, y + shadow, w, h, radius, C.ink);
  }
  fillRoundRect(ctx, x, y, w, h, radius, fill);

  if (stroke) {
    ctx.save();
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    if (dash) ctx.setLineDash(dash);
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.stroke();
    ctx.restore();
  }
}

/** ดาวสี่แฉกแบบวาดมือ */
function drawSparkle(ctx, cx, cy, r, fill = C.yellow, angle = 0, lineWidth = 3.5) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angle * Math.PI) / 180);
  ctx.beginPath();
  const k = 0.28;
  ctx.moveTo(0, -r);
  ctx.lineTo(r * k, -r * k);
  ctx.lineTo(r, 0);
  ctx.lineTo(r * k, r * k);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * k, r * k);
  ctx.lineTo(-r, 0);
  ctx.lineTo(-r * k, -r * k);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = C.ink;
  ctx.stroke();
  ctx.restore();
}

/** วงกลมจุดเล็ก ๆ */
function drawDot(ctx, cx, cy, r, color) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

/** เทปแปะมุมภาพ (สไตล์สมุดสκραปบุ๊ก) */
function drawTape(ctx, cx, cy, w, h, angle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angle * Math.PI) / 180);
  roundRectPath(ctx, -w / 2, -h / 2, w, h, 3);
  ctx.fillStyle = 'rgba(247, 214, 122, 0.9)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(36, 31, 28, 0.32)';
  ctx.stroke();
  // ขีดเล็ก ๆ ให้ดูเหมือนเทปกระดาษ
  ctx.strokeStyle = 'rgba(36, 31, 28, 0.14)';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * (w / 4), -h / 2 + 5);
    ctx.lineTo(i * (w / 4), h / 2 - 5);
    ctx.stroke();
  }
  ctx.restore();
}

/* ------------------------------------------------------------
 * Helper: ตัวอักษร
 * ------------------------------------------------------------ */
function setFont(ctx, weight, size, family = FONT_BODY) {
  ctx.font = `${weight} ${size}px ${family}`;
}

/** วาดข้อความพร้อมเงา (ไม่ใส่ stroke) */
function drawText(ctx, str, x, y, options = {}) {
  const {
    size = 24,
    weight = 600,
    family = FONT_BODY,
    color = C.ink,
    align = 'left',
    shadow = null
  } = options;

  setFont(ctx, weight, size, family);
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';

  if (shadow) {
    ctx.fillStyle = shadow.color;
    ctx.fillText(String(str), x + (shadow.dx || 0), y + (shadow.dy || 0));
  }
  ctx.fillStyle = color;
  ctx.fillText(String(str), x, y);
}

/** ข้อความตัวพิมพ์เล็กแบบเว้นระยะ (Latin) */
function drawSpacedText(ctx, str, cx, y, options = {}) {
  const {
    size = 18,
    weight = 700,
    family = FONT_LABEL,
    color = C.coralDeep,
    spacing = 4,
    align = 'center'
  } = options;

  setFont(ctx, weight, size, family);
  ctx.fillStyle = color;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  const chars = Array.from(String(str));
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((sum, w) => sum + w, 0) + spacing * Math.max(0, chars.length - 1);
  let x = align === 'center' ? cx - total / 2 : align === 'right' ? cx - total : cx;

  chars.forEach((ch, index) => {
    ctx.fillText(ch, x, y);
    x += widths[index] + spacing;
  });

  return total;
}

/* ------------------------------------------------------------
 * Helper: ตัดบรรทัดภาษาไทย
 * ใช้ Intl.Segmenter แบ่งคำ (ถ้าเบราว์เซอร์ไม่รองรับจะตัดทีละตัวอักษร)
 * ------------------------------------------------------------ */
let cachedSegmenter;
function getSegmenter() {
  if (cachedSegmenter !== undefined) return cachedSegmenter;
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      cachedSegmenter = new Intl.Segmenter('th', { granularity: 'word' });
    } else {
      cachedSegmenter = null;
    }
  } catch {
    cachedSegmenter = null;
  }
  return cachedSegmenter;
}

function tokenize(str) {
  const text = String(str || '');
  const segmenter = getSegmenter();
  if (segmenter) {
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/** ตัดข้อความเป็นหลายบรรทัดให้พอดีความกว้าง (ต้องตั้งฟอนต์ก่อนเรียก) */
function wrapLines(ctx, str, maxWidth) {
  const tokens = tokenize(str);
  const lines = [];
  let line = '';

  const flush = () => {
    if (line.trim().length > 0) lines.push(line.replace(/\s+$/g, ''));
    line = '';
  };

  for (const token of tokens) {
    if (token === '\n') {
      flush();
      continue;
    }
    const isSpace = /^\s+$/.test(token);
    if (!line && isSpace) continue;

    const candidate = line + token;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
      continue;
    }

    if (line) flush();

    if (ctx.measureText(token).width > maxWidth) {
      // คำยาวเกินบรรทัด: ตัดทีละตัวอักษร (grapheme)
      let part = '';
      for (const grapheme of Array.from(token)) {
        if (part && ctx.measureText(part + grapheme).width > maxWidth) {
          lines.push(part);
          part = grapheme;
        } else {
          part += grapheme;
        }
      }
      line = part;
    } else if (!isSpace) {
      line = token;
    }
  }
  flush();

  return lines.length > 0 ? lines : [''];
}

/** วาดหลายบรรทัด และคืนค่า baseline ของบรรทัดสุดท้าย */
function drawLines(ctx, lines, x, firstBaseline, lineHeight, options) {
  let y = firstBaseline;
  for (const line of lines) {
    drawText(ctx, line, x, y, options);
    y += lineHeight;
  }
  return y - lineHeight;
}

/* ------------------------------------------------------------
 * Helper: รูปภาพ
 * ------------------------------------------------------------ */
/**
 * โหลดเฟรมภาพจากวิดีโอตัวละคร (/videos/characters/<TYPE>.mp4) ไปวาดลงการ์ดแชร์
 * - ใช้วิดีโอซ่อนในหน้าเว็บ เลื่อนไปเฟรมที่ตัวละครยืนเต็มตัวสวย ๆ แล้วคัดลอกลง canvas
 * - คืนค่าเป็น <canvas> (ใช้กับ drawImageCover ได้เหมือนรูปภาพ) หรือ null ถ้าโหลดไม่ได้
 */
export function loadCharacterFrame(type, seekSeconds = 1.8) {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || !type) {
      resolve(null);
      return;
    }

    const code = String(type).trim().toUpperCase();
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.setAttribute('aria-hidden', 'true');
    video.style.cssText =
      'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;';

    let settled = false;
    let timeoutId = 0;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeoutId);
      video.removeAttribute('src');
      try {
        video.load();
      } catch {
        // ปล่อยผ่าน
      }
      video.remove();
      resolve(result);
    };

    const capture = () => {
      try {
        const width = video.videoWidth;
        const height = video.videoHeight;
        if (!width || !height) {
          finish(null);
          return;
        }
        const frame = document.createElement('canvas');
        frame.width = width;
        frame.height = height;
        const ctx = frame.getContext('2d');
        ctx.drawImage(video, 0, 0, width, height);
        finish(frame);
      } catch {
        finish(null);
      }
    };

    video.addEventListener(
      'loadeddata',
      () => {
        const duration = Number.isFinite(video.duration) ? video.duration : 0;
        const target = Math.min(
          Math.max(0.1, seekSeconds),
          Math.max(0.1, duration - 0.25)
        );
        video.addEventListener('seeked', capture, { once: true });
        try {
          video.currentTime = target;
        } catch {
          capture();
        }
      },
      { once: true }
    );
    video.addEventListener('error', () => finish(null), { once: true });
    timeoutId = setTimeout(() => finish(null), 10000);

    document.body.appendChild(video);
    video.src = `/videos/characters/${code}.mp4`;
  });
}

/** วาดรูป/เฟรมวิดีโอให้เต็มกรอบแบบ object-fit: cover (ครอปกลางภาพ) */
function drawImageCover(ctx, img, x, y, w, h, focusY = 0.5) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  const targetRatio = w / h;
  const sourceRatio = iw / ih;
  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;

  if (sourceRatio > targetRatio) {
    sw = ih * targetRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / targetRatio;
    // วิดีโอตัวละครเป็นแนวตั้ง 9:16 — เน้นส่วนล่างเล็กน้อยให้เห็นตัวละครเต็มตัว
    sy = (ih - sh) * focusY;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/* ------------------------------------------------------------
 * พื้นหลังกระดาษสมุดภาคสนาม
 * ------------------------------------------------------------ */
function drawBackground(ctx, W, H) {
  // กระดาษครีม
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);

  // ออร่าสีอ่อน ๆ ให้ดูมีชีวิต
  const blobs = [
    { x: 40, y: 80, r: 560, color: '27, 153, 139', alpha: 0.2 },
    { x: W - 10, y: 380, r: 500, color: '242, 183, 5', alpha: 0.24 },
    { x: 0, y: H - 160, r: 520, color: '228, 87, 46', alpha: 0.13 },
    { x: W - 40, y: H - 260, r: 460, color: '27, 153, 139', alpha: 0.14 }
  ];
  for (const b of blobs) {
    const gradient = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    gradient.addColorStop(0, `rgba(${b.color}, ${b.alpha})`);
    gradient.addColorStop(1, `rgba(${b.color}, 0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);
  }

  // ลายจุดฮาล์ฟโทน
  ctx.fillStyle = 'rgba(36, 31, 28, 0.055)';
  let row = 0;
  for (let y = 16; y < H; y += 26) {
    for (let x = (row % 2) * 13 + 10; x < W; x += 26) {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    row += 1;
  }

  // กรอบสีหมึก + เส้นประด้านใน
  ctx.save();
  ctx.lineWidth = 6;
  ctx.strokeStyle = C.ink;
  roundRectPath(ctx, 24, 24, W - 48, H - 48, 44);
  ctx.stroke();

  ctx.setLineDash([12, 10]);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(36, 31, 28, 0.28)';
  roundRectPath(ctx, 40, 40, W - 80, H - 80, 34);
  ctx.stroke();
  ctx.restore();
}

/** วาดการ์ดแชร์ผลลัพธ์ทั้งหมดลงบน canvas */
export function renderShareCard(canvas, { finalType, pairs, playerName, photo }) {
  const info = getMbtiTypeInfo(finalType);
  if (!info) {
    throw new Error(`Unknown MBTI type: ${finalType}`);
  }

  const W = SHARE_CARD_WIDTH;
  const H = SHARE_CARD_HEIGHT;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  const safePairs = Array.isArray(pairs) ? pairs.filter((p) => p && p.dim1 && p.dim2) : [];
  const displayName = String(playerName || '').trim() || 'นักสำรวจ';

  drawBackground(ctx, W, H);

  /* ---------- ส่วนหัว ---------- */
  drawSpacedText(ctx, 'FIELD JOURNAL · MBTI REPORT', W / 2, 94, {
    size: 19,
    weight: 700,
    family: FONT_LABEL,
    color: C.coralDeep,
    spacing: 4
  });

  // ชื่อแบรนด์ (เงาสีอิฐเยื้องด้านหลัง + ตัวหนังสือสีหมึก)
  drawText(ctx, 'THE ISLAND WITHIN', W / 2 + 4, 154, {
    size: 48,
    weight: 400,
    family: FONT_DISPLAY,
    color: C.coralDeep,
    align: 'center'
  });
  drawText(ctx, 'THE ISLAND WITHIN', W / 2, 150, {
    size: 48,
    weight: 400,
    family: FONT_DISPLAY,
    color: C.ink,
    align: 'center'
  });

  // ริบบิ้นสีเหลือง: ผลการวิเคราะห์ตัวตนฉบับสมบูรณ์
  const ribbonText = 'ผลการวิเคราะห์ตัวตนฉบับสมบูรณ์';
  setFont(ctx, 700, 30);
  const ribbonW = Math.min(W - 180, ctx.measureText(ribbonText).width + 96);
  const ribbonH = 58;
  const ribbonX = (W - ribbonW) / 2;
  const ribbonY = 174;
  drawPanel(ctx, ribbonX, ribbonY, ribbonW, ribbonH, {
    fill: C.yellow,
    lineWidth: 4.5,
    radius: 18,
    shadow: 5
  });
  drawText(ctx, ribbonText, W / 2, ribbonY + 39, {
    size: 30,
    weight: 700,
    color: C.ink,
    align: 'center'
  });

  // ชื่อผู้เล่น
  const labelText = 'บันทึกของนักสำรวจ: ';
  setFont(ctx, 700, 23);
  const labelW = ctx.measureText(labelText).width + 6;
  setFont(ctx, 700, 23);
  const nameW = ctx.measureText(displayName).width;
  const playerStartX = (W - (labelW + nameW)) / 2;
  drawText(ctx, labelText, playerStartX, 268, { size: 23, weight: 700, color: C.ink2 });
  drawText(ctx, displayName, playerStartX + labelW, 268, { size: 23, weight: 700, color: C.coralDeep });

  // ประดับน่ารัก ๆ รอบหัวการ์ด
  drawSparkle(ctx, 116, 96, 21, C.yellow, -10, 3.5);
  drawSparkle(ctx, 962, 86, 15, C.coral, 12, 3);
  drawSparkle(ctx, 986, 232, 12, C.yellow, -6, 2.8);
  drawDot(ctx, 84, 200, 6, C.mintDeep);
  drawDot(ctx, 1002, 150, 5, C.coral);

  /* ---------- แถวบน: รูปตัวละคร + ข้อมูลประเภท ---------- */
  const rowTop = 292;

  // การ์ดภาพโพลารอยด์ (เอียงเล็กน้อยเหมือนแปะในสมุด) — กรอบภาพ 4:5 สำหรับเฟรมวิดีโอตัวละคร
  const pW = 304;
  const pH = 417;
  const pX = 62;
  const pY = rowTop;
  ctx.save();
  ctx.translate(pX + pW / 2, pY + pH / 2);
  ctx.rotate((-2.2 * Math.PI) / 180);
  ctx.translate(-(pX + pW / 2), -(pY + pH / 2));

  fillRoundRect(ctx, pX + 9, pY + 9, pW, pH, 20, C.ink);
  drawPanel(ctx, pX, pY, pW, pH, { fill: C.white, lineWidth: 5, radius: 20, shadow: 0 });

  const photoPad = 14;
  const ix = pX + photoPad;
  const iy = pY + photoPad;
  const iw = pW - photoPad * 2;
  const ih = 345;

  // กรอบภาพ
  ctx.save();
  roundRectPath(ctx, ix, iy, iw, ih, 14);
  ctx.clip();
  ctx.fillStyle = '#ece2f7';
  ctx.fillRect(ix, iy, iw, ih);
  if (photo) {
    drawImageCover(ctx, photo, ix, iy, iw, ih, 0.78);
  } else {
    drawText(ctx, '?', ix + iw / 2, iy + ih / 2 + 40, {
      size: 120,
      weight: 700,
      family: FONT_DISPLAY,
      color: 'rgba(36, 31, 28, 0.3)',
      align: 'center'
    });
  }
  ctx.restore();

  ctx.save();
  ctx.lineWidth = 4;
  ctx.strokeStyle = C.ink;
  roundRectPath(ctx, ix, iy, iw, ih, 14);
  ctx.stroke();
  ctx.restore();

  drawSpacedText(ctx, 'CHARACTER · PORTRAIT', pX + pW / 2, pY + photoPad + ih + 34, {
    size: 12.5,
    weight: 700,
    family: FONT_LABEL,
    color: C.ink2,
    spacing: 2.2
  });

  // เทปแปะด้านบนการ์ด
  drawTape(ctx, pX + pW / 2 + 6, pY + 1, 116, 30, 3);
  ctx.restore();

  // ฝั่งขวาของแถวบน
  const rX = 388;
  const rW = 624;
  const rX2 = rX + rW;

  // ป้ายประเภท MBTI
  const badgeW = 268;
  const badgeH = 146;
  drawPanel(ctx, rX, rowTop, badgeW, badgeH, {
    fill: C.yellow,
    lineWidth: 5.5,
    radius: 24,
    shadow: 8
  });
  drawSpacedText(ctx, info.code, rX + badgeW / 2, rowTop + 94, {
    size: 80,
    weight: 400,
    family: FONT_DISPLAY,
    color: C.ink,
    spacing: 3
  });
  drawSpacedText(ctx, 'MBTI TYPE', rX + badgeW / 2, rowTop + 126, {
    size: 14,
    weight: 700,
    family: FONT_LABEL,
    color: '#6b4a12',
    spacing: 3
  });

  // ชื่อประเภท (อังกฤษ + ไทย)
  const nX = rX + badgeW + 22;
  const nW = rX2 - nX;
  let enSize = 26;
  setFont(ctx, 400, enSize, FONT_DISPLAY);
  while (ctx.measureText(info.enName).width > nW && enSize > 16) {
    enSize -= 1;
    setFont(ctx, 400, enSize, FONT_DISPLAY);
  }
  drawText(ctx, info.enName, nX, rowTop + 34, {
    size: enSize,
    weight: 400,
    family: FONT_DISPLAY,
    color: C.coralDeep
  });

  setFont(ctx, 700, 34);
  const nameLines = wrapLines(ctx, info.thName, nW).slice(0, 3);
  drawLines(ctx, nameLines, nX, rowTop + 80, 44, {
    size: 34,
    weight: 700,
    color: C.ink
  });

  // คีย์เวิร์ด (chip)
  const chipsTop = rowTop + badgeH + 18;
  const chipH = 44;
  let keywordSize = 22;
  const keywords = Array.isArray(info.keywords) ? info.keywords.slice(0, 3) : [];
  const chipWidthFor = (kw) => {
    setFont(ctx, 700, keywordSize);
    return ctx.measureText(kw).width + 38;
  };
  while (
    keywordSize > 17 &&
    keywords.reduce((sum, kw) => sum + chipWidthFor(kw), 0) + 12 * Math.max(0, keywords.length - 1) > rW
  ) {
    keywordSize -= 1;
  }
  let chipX = rX;
  for (const keyword of keywords) {
    const chipW = chipWidthFor(keyword);
    drawPanel(ctx, chipX, chipsTop, chipW, chipH, {
      fill: C.chipBg,
      stroke: C.chipLine,
      lineWidth: 3,
      radius: 22,
      shadow: 3
    });
    drawText(ctx, keyword, chipX + chipW / 2, chipsTop + 30, {
      size: keywordSize,
      weight: 700,
      color: '#5c4116',
      align: 'center'
    });
    chipX += chipW + 12;
  }

  // ฉายาบนเกาะ
  const aliasBaseline = chipsTop + chipH + 42;
  drawText(ctx, `ฉายาบนเกาะ · ${info.alias}`, rX, aliasBaseline, {
    size: 25,
    weight: 700,
    color: C.mintDeep
  });

  // กล่องตัวละคร
  const cTop = aliasBaseline + 16;
  const cPad = 16;
  setFont(ctx, 600, 21);
  const charLines = wrapLines(ctx, info.character, rW - cPad * 2 - 4);
  const cH = cPad + 30 + 8 + charLines.length * 30 + cPad - 2;
  drawPanel(ctx, rX, cTop, rW, cH, {
    fill: '#fff8e8',
    stroke: '#e4cfa6',
    lineWidth: 3,
    radius: 18,
    shadow: 5
  });

  setFont(ctx, 700, 18);
  const charChipW = ctx.measureText('ตัวละคร').width + 28;
  drawPanel(ctx, rX + cPad, cTop + cPad, charChipW, 30, {
    fill: '#fff1cf',
    stroke: '#e5c88f',
    lineWidth: 2,
    radius: 15,
    shadow: 0
  });
  drawText(ctx, 'ตัวละคร', rX + cPad + charChipW / 2, cTop + cPad + 21, {
    size: 18,
    weight: 700,
    color: '#7a5a2a',
    align: 'center'
  });

  drawLines(ctx, charLines, rX + cPad, cTop + cPad + 30 + 8 + 22, 30, {
    size: 21,
    weight: 600,
    color: C.ink
  });

  /* ---------- บันทึกสรุปตัวตน ---------- */
  const sTop = Math.max(pY + pH + 8, cTop + cH) + 22;
  const sX = 68;
  const sW = 944;
  const sPad = 26;
  setFont(ctx, 500, 24);
  const summaryLines = wrapLines(ctx, info.summary, sW - sPad * 2 - 8);
  const sH = sPad + 34 + 10 + summaryLines.length * 37 + sPad - 8;
  drawPanel(ctx, sX, sTop, sW, sH, {
    fill: C.white,
    lineWidth: 4.5,
    radius: 22,
    shadow: 7
  });
  drawText(ctx, 'บันทึกสรุปตัวตน', sX + sPad, sTop + sPad + 24, {
    size: 27,
    weight: 700,
    color: C.coralDeep
  });
  drawText(ctx, `16Personalities: ${info.reference}`, sX + sW - sPad, sTop + sPad + 24, {
    size: 19,
    weight: 600,
    color: C.ink2,
    align: 'right'
  });
  drawLines(ctx, summaryLines, sX + sPad, sTop + sPad + 34 + 10 + 24, 37, {
    size: 24,
    weight: 500,
    color: '#3b2d1f'
  });

  /* ---------- จุดแข็ง / บทบาทในทีม / ความเข้ากันได้ ---------- */
  const row2Top = sTop + sH + 20;
  const leftX = 68;
  const leftW = 456;
  const lPad = 22;
  const bulletTextX = leftX + lPad + 22;
  const bulletW = leftW - lPad * 2 - 22;
  setFont(ctx, 600, 21);
  const strengthBlocks = (info.strengths || []).map((item) => wrapLines(ctx, item, bulletW));
  const strengthLineCount = strengthBlocks.reduce((sum, block) => sum + block.length, 0);
  const leftContentH =
    lPad + 32 + 8 + strengthLineCount * 30 + Math.max(0, strengthBlocks.length - 1) * 6 + lPad - 6;

  // วัดขนาดฝั่งขวาก่อน เพื่อให้กล่องจุดแข็งฝั่งซ้ายสูงเท่ากันพอดี
  const rx = leftX + leftW + 18;
  const rw = 1012 - rx;
  const rPad = 20;

  setFont(ctx, 700, 24);
  const roleLines = wrapLines(ctx, info.teamRole, rw - rPad * 2);
  const roleH = rPad + 32 + 8 + roleLines.length * 34 + rPad - 6;

  const cpTop = row2Top + roleH + 14;
  const compat = info.compatible || {};
  setFont(ctx, 700, 24);
  const compatMainLines = wrapLines(ctx, `${compat.type || ''} • ${compat.name || ''}`, rw - rPad * 2);
  setFont(ctx, 500, 20);
  const compatDescLines = wrapLines(ctx, compat.description || '', rw - rPad * 2 - 4);
  const cpH =
    rPad + 32 + 8 + compatMainLines.length * 32 + 4 + compatDescLines.length * 29 + rPad - 6;

  const row2H = Math.max(leftContentH, cpTop + cpH - row2Top);

  // กล่องจุดแข็ง (สูงเท่ากับฝั่งขวา)
  drawPanel(ctx, leftX, row2Top, leftW, row2H, {
    fill: C.greenBg,
    stroke: C.greenLine,
    lineWidth: 3.5,
    radius: 20,
    shadow: 6
  });
  drawText(ctx, 'จุดแข็ง', leftX + lPad, row2Top + lPad + 22, {
    size: 26,
    weight: 700,
    color: C.green
  });
  let bulletY = row2Top + lPad + 32 + 8 + 22;
  for (const block of strengthBlocks) {
    drawDot(ctx, leftX + lPad + 7, bulletY - 7, 5, C.green);
    for (const line of block) {
      drawText(ctx, line, bulletTextX, bulletY, { size: 21, weight: 600, color: '#33291f' });
      bulletY += 30;
    }
    bulletY += 6;
  }
  // ประดับเล็ก ๆ มุมล่างขวาของกล่องจุดแข็ง
  if (row2H - leftContentH > 46) {
    drawSparkle(ctx, leftX + leftW - 42, row2Top + row2H - 38, 14, C.yellow, -8, 3);
    drawDot(ctx, leftX + leftW - 72, row2Top + row2H - 30, 4.5, C.greenLine);
  }

  // บทบาทในทีม
  drawPanel(ctx, rx, row2Top, rw, roleH, {
    fill: C.yellowBg,
    stroke: C.yellowLine,
    lineWidth: 3.5,
    radius: 20,
    shadow: 6
  });
  drawText(ctx, 'บทบาทในทีม', rx + rPad, row2Top + rPad + 22, {
    size: 25,
    weight: 700,
    color: '#8a5a00'
  });
  drawLines(ctx, roleLines, rx + rPad, row2Top + rPad + 32 + 8 + 25, 34, {
    size: 24,
    weight: 700,
    color: C.ink
  });

  // ความเข้ากันได้บนเกาะ
  drawPanel(ctx, rx, cpTop, rw, cpH, {
    fill: C.blueBg,
    stroke: C.blueLine,
    lineWidth: 3.5,
    radius: 20,
    shadow: 6
  });
  drawText(ctx, 'ความเข้ากันได้บนเกาะ', rx + rPad, cpTop + rPad + 22, {
    size: 25,
    weight: 700,
    color: C.blue
  });
  const compatMainEnd = drawLines(
    ctx,
    compatMainLines,
    rx + rPad,
    cpTop + rPad + 32 + 8 + 24,
    32,
    { size: 24, weight: 700, color: C.ink }
  );
  drawLines(ctx, compatDescLines, rx + rPad, compatMainEnd + 34, 29, {
    size: 20,
    weight: 500,
    color: '#3f586e'
  });

  /* ---------- สัดส่วนบุคลิกภาพ ---------- */
  let contentBottom = row2Top + row2H;

  if (safePairs.length > 0) {
    const dTop = contentBottom + 18;
    const dX = 68;
    const dW = 944;
    const dPad = 22;
    const gridTop = dTop + dPad + 30 + 14;
    const itemStep = 56;
    const rows = Math.ceil(Math.min(safePairs.length, 4) / 2);
    const dH = (gridTop - dTop) + rows * itemStep - 14 + dPad - 4;

    drawPanel(ctx, dX, dTop, dW, dH, {
      fill: C.white,
      lineWidth: 4.5,
      radius: 22,
      shadow: 7
    });
    drawText(ctx, 'สัดส่วนบุคลิกภาพ', dX + dPad, dTop + dPad + 22, {
      size: 25,
      weight: 700,
      color: C.ink
    });
    drawText(ctx, 'สัดส่วนของแต่ละด้าน (0-100%)', dX + dW - dPad, dTop + dPad + 22, {
      size: 19,
      weight: 600,
      color: C.ink2,
      align: 'right'
    });

    const colGap = 28;
    const cw = (dW - dPad * 2 - colGap) / 2;
    safePairs.slice(0, 4).forEach((pair, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const ix = dX + dPad + col * (cw + colGap);
      const iy = gridTop + row * itemStep;
      const firstDominant = pair.dominant === pair.dim1;
      const label = PAIR_LABELS[`${pair.dim1}-${pair.dim2}`] || `ด้านที่ ${index + 1}`;

      drawText(ctx, label, ix, iy + 19, { size: 20, weight: 700, color: C.ink });

      const v1 = `${pair.dim1} ${pair.pct1}%`;
      const v2 = `${pair.dim2} ${pair.pct2}%`;
      setFont(ctx, 700, 19);
      const w1 = ctx.measureText(v1).width;
      const w2 = ctx.measureText(v2).width;
      drawText(ctx, v1, ix + cw - w2 - 18, iy + 19, {
        size: 19,
        weight: 700,
        align: 'right',
        color: firstDominant ? C.blue : '#a2927c'
      });
      drawText(ctx, v2, ix + cw, iy + 19, {
        size: 19,
        weight: 700,
        align: 'right',
        color: firstDominant ? '#a2927c' : C.coralBar
      });
      // กันข้อความชนกันเมื่อความกว้างไม่พอ
      if (w1 + w2 + 18 > cw) {
        // (กรณีนี้ไม่ควรเกิดขึ้นกับข้อความรูปแบบนี้)
      }

      const barY = iy + 28;
      const barH = 13;
      fillRoundRect(ctx, ix, barY, cw, barH, 6.5, '#efe2cd');
      ctx.save();
      roundRectPath(ctx, ix, barY, cw, barH, 6.5);
      ctx.clip();
      const pct1 = Math.max(0, Math.min(100, Number(pair.pct1) || 0));
      const pct2 = Math.max(0, Math.min(100, Number(pair.pct2) || 0));
      ctx.fillStyle = C.blue;
      ctx.fillRect(ix, barY, (cw * pct1) / 100, barH);
      ctx.fillStyle = C.coralBar;
      ctx.fillRect(ix + (cw * pct1) / 100, barY, (cw * pct2) / 100, barH);
      ctx.restore();
    });

    contentBottom = dTop + dH;
  }

  /* ---------- ส่วนท้าย ---------- */
  const footerBaseline = Math.max(H - 72, contentBottom + 62);
  ctx.save();
  ctx.strokeStyle = 'rgba(36, 31, 28, 0.25)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([3, 9]);
  ctx.beginPath();
  ctx.moveTo(W / 2 - 210, footerBaseline - 30);
  ctx.lineTo(W / 2 + 210, footerBaseline - 30);
  ctx.stroke();
  ctx.restore();
  drawSparkle(ctx, W / 2 - 232, footerBaseline - 32, 11, C.yellow, -8, 2.5);
  drawSparkle(ctx, W / 2 + 232, footerBaseline - 32, 11, C.coral, 8, 2.5);
  drawSpacedText(
    ctx,
    'THE ISLAND WITHIN · FIELD JOURNAL OF THE INNER SELF',
    W / 2,
    footerBaseline,
    {
      size: 15.5,
      weight: 700,
      family: FONT_LABEL,
      color: C.ink2,
      spacing: 2.2
    }
  );

  return {
    width: W,
    height: H,
    contentBottom,
    footerBaseline,
    photoLoaded: Boolean(photo)
  };
}
