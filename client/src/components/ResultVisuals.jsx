import React, { useEffect, useRef } from 'react';
import { playWithSound, releaseSoundUnlock } from '../utils/videoSound';

const LETTER_ORDER = ['I', 'E', 'S', 'N', 'T', 'F', 'J', 'P'];

const LETTER_LABELS = {
  I: 'เก็บตัว',
  E: 'เข้าสังคม',
  S: 'ข้อมูลจริง',
  N: 'ภาพรวม',
  T: 'เหตุผล',
  F: 'ความรู้สึก',
  J: 'วางแผน',
  P: 'ยืดหยุ่น'
};

/**
 * กรอบวิดีโอแนวตั้งสำหรับตัวละครคาปิบาร่า (1080×1920 → แสดงในกรอบ 9:16)
 * - เล่นวนซ้ำแบบมีเสียงตามค่าปุ่มลำโพงกลาง (playWithSound)
 * - ถ้าไม่มีวิดีโอจะแสดงภาพร่างพร้อมข้อความ "เร็ว ๆ นี้"
 */
export function PortraitFrame({
  videoSrc,
  poster,
  alt = 'ตัวละครคาปิบาร่าประจำผลลัพธ์'
}) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!videoSrc || !video) return undefined;

    playWithSound(video);
    return () => releaseSoundUnlock(video);
  }, [videoSrc]);

  return (
    <div className="portrait-wrap">
      <figure className="portrait-frame">
        <div className={`portrait-inner${videoSrc ? ' is-photo' : ''}`}>
          {videoSrc ? (
            <video
              key={videoSrc}
              ref={videoRef}
              className="portrait-img portrait-video"
              src={videoSrc}
              poster={poster}
              loop
              playsInline
              preload="auto"
              controls={false}
              disablePictureInPicture
              tabIndex={-1}
              role="img"
              aria-label={alt}
            />
          ) : (
            <>
              <svg className="portrait-silhouette" viewBox="0 0 64 64" aria-hidden="true">
                <circle
                  cx="32"
                  cy="21"
                  r="12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeDasharray="3 4"
                />
                <path
                  d="M11 58 C11 43 20 36 32 36 C44 36 53 43 53 58"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeDasharray="3 4"
                  strokeLinecap="round"
                />
              </svg>
              <div className="portrait-caption">
                ตัวละครการ์ตูน
                <span>เร็ว ๆ นี้</span>
              </div>
            </>
          )}
        </div>
        <span className="portrait-strip">CHARACTER · PORTRAIT</span>
      </figure>
    </div>
  );
}

/**
 * กราฟเรดาร์ 8 แกน (I, E, S, N, T, F, J, P)
 * ค่าของแต่ละตัวอักษรคือเปอร์เซ็นต์ของด้านนั้น ๆ
 */
export function RadarChart({ pairs, finalType }) {
  const list = Array.isArray(pairs) ? pairs : [];
  const values = {};
  list.forEach((pair) => {
    values[pair.dim1] = pair.pct1;
    values[pair.dim2] = pair.pct2;
  });

  const width = 520;
  const height = 400;
  const cx = width / 2;
  const cy = 198;
  const maxR = 116;
  const labelR = 132;
  const n = LETTER_ORDER.length;
  const startAngle = -Math.PI / 2;

  const angleAt = (i) => startAngle + (i * 2 * Math.PI) / n;

  const pointAt = (i, radius) => {
    const a = angleAt(i);
    return { x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius };
  };

  const ringPoints = (pct) =>
    LETTER_ORDER.map((_, i) => {
      const p = pointAt(i, (pct / 100) * maxR);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');

  const data = LETTER_ORDER.map((letter, i) => {
    const value = values[letter] ?? 0;
    const p = pointAt(i, (value / 100) * maxR);
    return {
      letter,
      value,
      x: p.x,
      y: p.y,
      dominant: Boolean(finalType && finalType.includes(letter))
    };
  });

  const dataPolygon = data.map((d) => `${d.x.toFixed(1)},${d.y.toFixed(1)}`).join(' ');

  const ariaLabel =
    `แผนภาพเรดาร์ผลลัพธ์ MBTI ${finalType || ''}: ` +
    LETTER_ORDER.map((letter) => `${LETTER_LABELS[letter]} ${letter} ${values[letter] ?? 0}%`).join(', ');

  const labelAnchor = (i) => {
    const cos = Math.cos(angleAt(i));
    if (Math.abs(cos) < 0.3) return 'middle';
    return cos > 0 ? 'start' : 'end';
  };

  return (
    <div className="radar-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={ariaLabel} className="radar-svg">
        <title>{ariaLabel}</title>

        {/* วงแหวนระดับคะแนน */}
        {[25, 50, 75, 100].map((pct) => (
          <polygon
            key={pct}
            points={ringPoints(pct)}
            className={pct === 100 ? 'radar-ring radar-ring-outer' : 'radar-ring'}
          />
        ))}

        {/* เส้นแกน */}
        {LETTER_ORDER.map((letter, i) => {
          const p = pointAt(i, maxR);
          return <line key={letter} x1={cx} y1={cy} x2={p.x} y2={p.y} className="radar-axis" />;
        })}

        {/* ป้ายสเกล */}
        {[25, 50, 75, 100].map((pct) => {
          const p = pointAt(0, (pct / 100) * maxR);
          return (
            <text key={pct} x={p.x - 7} y={p.y + 3} textAnchor="end" className="radar-scale">
              {pct}%
            </text>
          );
        })}

        {/* พื้นที่ข้อมูล */}
        <polygon points={dataPolygon} className="radar-area" />

        {/* จุดข้อมูล */}
        {data.map((d) => (
          <circle
            key={d.letter}
            cx={d.x}
            cy={d.y}
            r="5.5"
            className={d.dominant ? 'radar-dot radar-dot-on' : 'radar-dot'}
          />
        ))}

        {/* ป้ายชื่อแต่ละด้าน */}
        {LETTER_ORDER.map((letter, i) => {
          const p = pointAt(i, labelR);
          const dominant = Boolean(finalType && finalType.includes(letter));
          return (
            <text
              key={letter}
              x={p.x}
              y={p.y}
              textAnchor={labelAnchor(i)}
              dominantBaseline="middle"
              className={dominant ? 'radar-label radar-label-on' : 'radar-label'}
            >
              {LETTER_LABELS[letter]} ({letter})
            </text>
          );
        })}
      </svg>
      <p className="radar-caption">สัดส่วนของแต่ละด้าน (0–100%)</p>
    </div>
  );
}
