import React, { useEffect, useRef, useState } from 'react';
import { playWithSound, releaseSoundUnlock } from '../utils/videoSound';

/**
 * วิดีโอพื้นหลังแบบเล่นไป-กลับวนไปเรื่อย ๆ (ping-pong)
 *
 * ใช้สองคลิปซ้อนกัน: คลิปเล่นไปข้างหน้า + คลิปที่ย้อนกลับแล้ว
 * พอคลิปแรกเล่นจบจะสลับไปเล่นคลิปย้อนกลับทันที แล้วสลับกลับไปมาเรื่อย ๆ
 * เฟรมสุดท้ายของคลิปหนึ่งตรงกับเฟรมแรกของอีกคลิป ทำให้ไม่มีรอยตัดหรือจอดำ
 */
export default function PingPongVideo({
  forwardSrc,
  reverseSrc,
  active = true,
  className = '',
  style
}) {
  const forwardRef = useRef(null);
  const reverseRef = useRef(null);
  const [phase, setPhase] = useState('forward');
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
    const forward = forwardRef.current;
    const reverse = reverseRef.current;
    if (!forward || !reverse) return undefined;

    if (!active) {
      releaseSoundUnlock(forward);
      releaseSoundUnlock(reverse);
      forward.pause();
      reverse.pause();
      return undefined;
    }

    // เริ่มฉากใหม่จากคลิปไปข้างหน้าเสมอ
    setPhase('forward');
    releaseSoundUnlock(reverse);
    reverse.pause();
    forward.pause();
    try {
      reverse.currentTime = 0;
      forward.currentTime = 0;
    } catch {
      // วิดีโอยังโหลด metadata ไม่เสร็จ ให้เล่นจากต้นตามปกติ
    }
    playWithSound(forward);

    return () => {
      releaseSoundUnlock(forward);
      releaseSoundUnlock(reverse);
      forward.pause();
      reverse.pause();
    };
  }, [active]);

  const handleEnded = (finished) => {
    if (!activeRef.current) return;

    const from = finished === 'forward' ? forwardRef.current : reverseRef.current;
    const to = finished === 'forward' ? reverseRef.current : forwardRef.current;
    if (!from || !to) return;

    const nextPhase = finished === 'forward' ? 'reverse' : 'forward';

    releaseSoundUnlock(from);
    setPhase(nextPhase);

    // คลิปถัดไปเริ่มจากเฟรมแรก (ซึ่งต่อเนื่องจากเฟรมสุดท้ายของคลิปที่เพิ่งจบ)
    try {
      to.currentTime = 0;
    } catch {
      // ปล่อยให้ play() เริ่มจากต้นเอง
    }
    playWithSound(to);

    // กรอกลับคลิปเดิมไปเฟรมแรกตอนที่ซ่อนอยู่ จะได้พร้อมเล่นในรอบถัดไปทันที
    try {
      from.currentTime = 0;
    } catch {
      // ไม่เป็นไร
    }
  };

  return (
    <>
      <video
        ref={forwardRef}
        className={`pingpong-video${phase === 'forward' ? ' is-live' : ''}${className ? ` ${className}` : ''}`}
        style={style}
        src={forwardSrc}
        preload="auto"
        playsInline
        onEnded={() => handleEnded('forward')}
      />
      <video
        ref={reverseRef}
        className={`pingpong-video${phase === 'reverse' ? ' is-live' : ''}${className ? ` ${className}` : ''}`}
        style={style}
        src={reverseSrc}
        preload="auto"
        playsInline
        onEnded={() => handleEnded('reverse')}
      />
    </>
  );
}
