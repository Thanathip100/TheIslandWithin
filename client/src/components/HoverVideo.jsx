import React, { useEffect, useRef, useState } from 'react';
import { playWithSound, releaseSoundUnlock } from '../utils/videoSound';

/**
 * วิดีโอพรีวิวแบบ "ภาพนิ่ง" ที่จะเล่นเมื่อผู้ใช้ hover (หรือโฟกัส) การ์ดที่มันอยู่
 * - ค่าเริ่มต้นหยุดที่เฟรมแรก
 * - hover แล้วเล่นแบบมีเสียง + loop
 * - ออกจาก hover แล้วหยุดและกลับไปเฟรมแรก
 * - ถ้าเบราว์เซอร์ตั้งค่า reduced motion จะไม่เล่นอัตโนมัติ
 */
export default function HoverVideo({ src, className = '', active = true }) {
  const videoRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const target = video.closest('button') || video;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const stop = () => {
      releaseSoundUnlock(video);
      video.pause();
      try {
        video.currentTime = 0;
      } catch {
        // บางเบราว์เซอร์ยังไม่พร้อม seek — ปล่อยผ่านได้
      }
    };

    // ไม่ต้องเล่นพรีวิวแล้ว (เช่น เลือกคำตอบไปแล้ว มีวิดีโอผลลัพธ์ขึ้นบัง)
    if (!active) {
      stop();
      return undefined;
    }

    const play = () => {
      if (reducedMotion.matches) return;
      playWithSound(video);
    };

    target.addEventListener('pointerenter', play);
    target.addEventListener('pointerleave', stop);
    target.addEventListener('focusin', play);
    target.addEventListener('focusout', stop);

    return () => {
      target.removeEventListener('pointerenter', play);
      target.removeEventListener('pointerleave', stop);
      target.removeEventListener('focusin', play);
      target.removeEventListener('focusout', stop);
      releaseSoundUnlock(video);
    };
  }, [src, active]);

  if (!src || failed) {
    return <span className={`hover-video hover-video-fallback ${className}`} aria-hidden="true" />;
  }

  return (
    <video
      ref={videoRef}
      className={`hover-video ${className}`}
      src={src}
      playsInline
      loop
      preload="metadata"
      tabIndex={-1}
      aria-hidden="true"
      onLoadedMetadata={(event) => {
        // ดึงเฟรมแรกออกมาแสดงเป็นภาพนิ่งก่อน hover
        try {
          event.currentTarget.currentTime = 0.05;
        } catch {
          // ไม่สามารถ seek ได้ก็ปล่อยให้แสดงเฟรมที่มีอยู่
        }
      }}
      onError={() => setFailed(true)}
    />
  );
}
