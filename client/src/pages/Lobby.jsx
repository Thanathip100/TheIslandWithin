import React, { useEffect, useRef } from 'react';
import { playWithSound, releaseSoundUnlock } from '../utils/videoSound';

export default function Lobby({ roomCode, players, isHost, handleHostStartGame }) {
  const bgVideoRef = useRef(null);

  useEffect(() => {
    const video = bgVideoRef.current;
    playWithSound(video);
    return () => releaseSoundUnlock(video);
  }, []);

  return (
    <div className="screen sky-bg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>

      {/* Background Video */}
      <video
        ref={bgVideoRef}
        className="cartoon-video"
        loop
        playsInline
        src="/videos/home_bg2_loop.mp4"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0, opacity: 0.5 }}
      />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(195,244,255,0.35), rgba(255,242,189,0.6))', zIndex: 1 }} />

      {/* Lobby Box */}
      <div className="lobby-card card">

        <div className="pill pill-yellow" style={{ letterSpacing: '2px', marginBottom: '10px' }}>ROOM CODE</div>
        <div className="room-code">
          {roomCode}
        </div>

        <div style={{ fontSize: '15px', marginBottom: '14px', textAlign: 'left', fontWeight: 700 }}>
          ลูกเรือในห้องสำรวจ ({players.length}/4 คน):
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '18px' }}>
          {players.map((p, idx) => (
            <div key={idx} className={`player-row${p.isHost ? ' is-host' : ''}`}>
              <span>{p.name}</span>
              <span style={{ fontSize: '12px', color: 'var(--ink-2)' }}>{p.isHost ? 'หัวหน้าเรือ' : 'พร้อมออกเดินทาง'}</span>
            </div>
          ))}
        </div>

        {/* เงื่อนไขของเกม: ย้ายมาจากหน้าก่อนไปตอบคำถาม ให้เห็นก่อนเริ่มเล่น */}
        <div className="lobby-rule" role="note">
          <span className="lobby-rule-title">เงื่อนไขของเกม</span>
          <div>
            หลังกดไปตอบคำถาม คุณมีเวลาเลือกคำตอบเพียง <strong>10 วินาที</strong> ต่อข้อ
            ถ้าตอบไม่ทันจะต้องกลับไปหน้าแรกเพื่อเริ่มต้นการผจญภัยใหม่
          </div>
        </div>

        {isHost ? (
          <button onClick={handleHostStartGame} className="btn btn-primary btn-block" style={{ padding: '16px', fontSize: '16px' }}>
            เริ่มการผจญภัยพร้อมกัน
          </button>
        ) : (
          <div className="pill pill-yellow" style={{ padding: '14px', width: '100%', justifyContent: 'center', fontSize: '14px' }}>
            กำลังรอหัวหน้าห้องสั่งออกเรือ...
          </div>
        )}

      </div>
    </div>
  );
}
