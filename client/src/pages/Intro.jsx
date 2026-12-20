import React, { useEffect, useRef, useState } from 'react';
import { playWithSound, releaseSoundUnlock } from '../utils/videoSound';

// บทนำมี 2 ช่วง: intro.mp4 ต่อด้วย intro2.mp4
const INTRO_VIDEOS = ['/videos/intro.mp4', '/videos/intro2.mp4'];
// ระยะเวลาเฟดเปลี่ยนคลิป (ต้องตรงกับ transition opacity ตอนเล่นปกติ)
const INTRO_FADE_MS = 500;

export default function Intro({
  introVideoRef,
  isIntroZoomingOut,
  isIntroZoomingIn,
  handleFinishIntro
}) {
  const [videoIndex, setVideoIndex] = useState(0);
  // ใช้เฟดวิดีโอออกก่อน แล้วค่อยสลับไปคลิปถัดไปและเฟดเข้า
  const [videoOpacity, setVideoOpacity] = useState(1);
  const switchTimerRef = useRef(null);
  const fadeRafRef = useRef({ raf1: 0, raf2: 0 });
  const isSwitchingRef = useRef(false);
  const isLastVideo = videoIndex >= INTRO_VIDEOS.length - 1;

  // เล่นบทนำแต่ละช่วงพร้อมเสียง (รวมถึงตอนเปลี่ยนจาก intro.mp4 ไป intro2.mp4)
  useEffect(() => {
    const video = introVideoRef.current;
    if (!video) return undefined;

    video.currentTime = 0;
    playWithSound(video);
    return () => releaseSoundUnlock(video);
  }, [videoIndex, introVideoRef]);

  // ยกเลิกการรอเปลี่ยนคลิป/เฟดเข้า (เช่น กดข้ามบทนำระหว่างเฟด)
  const cancelPendingSwitch = () => {
    if (switchTimerRef.current) {
      clearTimeout(switchTimerRef.current);
      switchTimerRef.current = null;
    }
    if (fadeRafRef.current.raf1) {
      cancelAnimationFrame(fadeRafRef.current.raf1);
      fadeRafRef.current.raf1 = 0;
    }
    if (fadeRafRef.current.raf2) {
      cancelAnimationFrame(fadeRafRef.current.raf2);
      fadeRafRef.current.raf2 = 0;
    }
    isSwitchingRef.current = false;
  };

  useEffect(() => () => {
    if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    if (fadeRafRef.current.raf1) cancelAnimationFrame(fadeRafRef.current.raf1);
    if (fadeRafRef.current.raf2) cancelAnimationFrame(fadeRafRef.current.raf2);
  }, []);

  const handleVideoEnded = () => {
    if (isSwitchingRef.current) return;

    if (isLastVideo) {
      handleFinishIntro();
      return;
    }

    isSwitchingRef.current = true;

    // 1) เฟดคลิปปัจจุบันออกจนมืดก่อน
    setVideoOpacity(0);

    switchTimerRef.current = setTimeout(() => {
      switchTimerRef.current = null;

      // 2) เปลี่ยนเป็นคลิปถัดไป (เริ่มที่ opacity 0) แล้วค่อยเฟดเข้า
      setVideoIndex((prev) => prev + 1);

      const runFadeIn = () => {
        fadeRafRef.current.raf1 = requestAnimationFrame(() => {
          fadeRafRef.current.raf1 = 0;
          fadeRafRef.current.raf2 = requestAnimationFrame(() => {
            fadeRafRef.current.raf2 = 0;
            isSwitchingRef.current = false;
            setVideoOpacity(1);
          });
        });
      };

      runFadeIn();
    }, INTRO_FADE_MS);
  };

  const handleSkipIntro = () => {
    cancelPendingSwitch();
    handleFinishIntro();
  };

  const videoFadeOpacity = isIntroZoomingIn ? 0 : (isIntroZoomingOut ? 0.3 : videoOpacity);

  return (
    <div className="screen" style={{ background: '#1b1b3a', zIndex: 9999 }}>
      <video
        ref={introVideoRef}
        key={INTRO_VIDEOS[videoIndex]}
        src={INTRO_VIDEOS[videoIndex]}
        playsInline
        controls={false}
        onEnded={handleVideoEnded}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: isIntroZoomingOut ? 'scale(1.15)' : (isIntroZoomingIn ? 'scale(1.22)' : 'scale(1)'),
          opacity: videoFadeOpacity,
          transition: isIntroZoomingOut
            ? 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.8s ease'
            : isIntroZoomingIn
              ? 'transform 0.65s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.65s ease'
              : `transform 0.65s cubic-bezier(0.4, 0, 0.2, 1), opacity ${INTRO_FADE_MS}ms ease`
        }}
      />

      <div
        className="pill pill-yellow scene-label"
        style={{ opacity: isIntroZoomingIn ? 0 : 1, transition: 'opacity 0.3s ease' }}
      >
        อารัมภบท: กำเนิดการเดินทาง ({videoIndex + 1}/{INTRO_VIDEOS.length})
      </div>

      <button
        onClick={handleSkipIntro}
        className="btn btn-ghost skip-btn"
        style={{ padding: '9px 20px', fontSize: '14px', opacity: isIntroZoomingIn ? 0 : 1, transition: 'opacity 0.3s ease' }}
      >
        ข้ามบทนำ →
      </button>
    </div>
  );
}
