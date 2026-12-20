import React, { useEffect, useMemo, useState } from 'react';

/**
 * แบ่งข้อความเป็น "ตัวอักษรที่มองเห็น" ทีละตัว
 * ใช้ Intl.Segmenter เพื่อไม่ให้สระ/วรรณยุกต์ไทยหรืออีโมจิถูกแยกออกจากกัน
 */
function splitGraphemes(text) {
  const value = String(text || '');
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter('th', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(value), (part) => part.segment);
  }
  return Array.from(value);
}

/**
 * ข้อความแบบ "พิมพ์ทีละตัว"
 * - เคารพ prefers-reduced-motion: ถ้าเครื่องตั้งค่าลดการเคลื่อนไหว จะแสดงเต็มทันที
 * - จองพื้นที่ตามข้อความเต็มไว้ล่วงหน้า การ์ดจึงไม่กระโดดขณะพิมพ์
 * - screen reader อ่านข้อความเต็มผ่าน aria-label
 */
export default function TypewriterText({
  text = '',
  speed = 30,
  startDelay = 0,
  as: Tag = 'span',
  className = '',
  caret = true
}) {
  const characters = useMemo(() => splitGraphemes(text), [text]);
  const [visibleCount, setVisibleCount] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 0;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? characters.length : 0;
  });

  useEffect(() => {
    if (!characters.length) return undefined;

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) return undefined;

    let intervalId;
    let index = 0;

    const startTimer = setTimeout(() => {
      setVisibleCount(0);
      intervalId = setInterval(() => {
        index += 1;
        setVisibleCount(index);
        if (index >= characters.length) {
          clearInterval(intervalId);
        }
      }, Math.max(8, speed));
    }, Math.max(0, startDelay));

    return () => {
      clearTimeout(startTimer);
      clearInterval(intervalId);
    };
  }, [characters, speed, startDelay]);

  const isTyping = visibleCount < characters.length;

  return (
    <Tag className={`typewriter ${className}`.trim()} aria-label={text}>
      <span className="typewriter-sizer" aria-hidden="true">
        {text}
      </span>
      <span className="typewriter-live" aria-hidden="true">
        {characters.slice(0, visibleCount).join('')}
        {caret && isTyping && <span className="type-caret" />}
      </span>
    </Tag>
  );
}
