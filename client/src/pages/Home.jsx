import React from 'react';
import PingPongVideo from '../components/PingPongVideo';

export default function Home({
  homeStep,
  setHomeStep,
  isHomeZoomingIn,
  playerName,
  setPlayerName,
  showJoinBox,
  setShowJoinBox,
  joinInput,
  setJoinInput,
  handleCreateRoom,
  handleJoinRoom,
  user,
  onOpenProfile,
  onLogout,
  notice,
  onDismissNotice
}) {
  return (
    <div className="screen sky-bg">

      {/* Header */}
      <header className="home-header" style={{ opacity: isHomeZoomingIn ? 0 : 1, transition: 'opacity 0.4s ease' }}>
        <div className="home-actions">
          <button
            onClick={onOpenProfile}
            className="btn btn-yellow"
            style={{ padding: '8px 16px', fontSize: '13px', boxShadow: '3px 3px 0 var(--ink)' }}
          >
            {user?.displayName || user?.username || 'โปรไฟล์'}
          </button>
          <button onClick={onLogout} className="btn btn-ghost" style={{ padding: '8px 14px', fontSize: '13px', boxShadow: '3px 3px 0 var(--ink)' }}>
            ออกจากระบบ
          </button>
        </div>
      </header>

      {notice && (
        <div className="home-notice" role="alert">
          <span className="home-notice-tag">แจ้งเตือน</span>
          <span className="home-notice-text">{notice}</span>
          <button
            type="button"
            className="home-notice-close"
            onClick={onDismissNotice}
            aria-label="ปิดข้อความแจ้งเตือน"
          >
            ×
          </button>
        </div>
      )}

      {/* Main Container */}
      <div style={{
        position: 'relative', zIndex: 5, width: '100%', height: '200vh',
        transform: (homeStep === 1 ? 'translateY(-100vh)' : 'translateY(0)') + (isHomeZoomingIn ? ' scale(1.2)' : ' scale(1)'),
        opacity: isHomeZoomingIn ? 0 : 1,
        transition: 'transform 0.95s cubic-bezier(0.65, 0, 0.35, 1), opacity 0.65s ease'
      }}>

        {/* SECTION 1: หน้าแรก */}
        <section className="home-section">
          {/* วิดีโอฉากแรกเล่นไป-กลับวนไปเรื่อย ๆ พร้อมเสียง (หยุดเมื่อเปลี่ยนไปฉากที่ 2) */}
          <PingPongVideo
            forwardSrc="/videos/homeupdate.mp4"
            reverseSrc="/videos/homeupdate_rev.mp4"
            active={homeStep === 0}
            className="hero-video cartoon-video"
          />
          <div className="hero-fade-bottom" />
          <div className="hero-fade-side" aria-hidden="true" />

          {/* ข้อความหลัก + ปุ่มเริ่ม: อยู่ฝั่งขวา ไม่บังภาพเรือและคาปิบาร่า */}
          <div className="hero-panel">
            <div className="hero-copy">
              <h1 className="display-title hero-title">
                THE<br />ISLAND<br />WITHIN
              </h1>
              <p className="hero-sub">
                <span className="hero-sub-en">Explore the Unknown, Discover Your MBTI</span>
                <span className="hero-sub-th">การผจญภัยเพื่อค้นหาตัวตนข้างใน</span>
              </p>
            </div>

            <div className="hero-cta-wrap">
              <button
                onClick={() => setHomeStep(1)}
                className="btn btn-primary pop-in hero-cta"
              >
                เริ่มต้นการผจญภัย ↓
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 2: หน้าสร้างห้อง / ใส่ชื่อ */}
        <section className="home-section">
          <PingPongVideo
            forwardSrc="/videos/home_bg2.mp4"
            reverseSrc="/videos/home_bg2_rev.mp4"
            active={homeStep === 1}
            className="hero-video cartoon-video"
            style={{ filter: 'saturate(1.02) contrast(1.06) brightness(1.02) sepia(0.08)' }}
          />
          <div className="hero-fade-top" />

          <div className="entry-card card">
            <span className="entry-kicker">FIELD NOTE · 01</span>
            <h2 className="entry-title">บันทึกรายนามผู้รอดชีวิต</h2>
            <p className="entry-desc">สำรวจเกาะแห่งตัวตนคนเดียว หรือรวมกลุ่มได้สูงสุด 4 คน</p>

            <p className="entry-user">เข้าสู่ระบบเป็น: {user?.displayName || user?.username}</p>

            <input
              type="text"
              className="cartoon-input"
              placeholder="พิมพ์ชื่อของคุณที่นี่..."
              value={playerName}
              autoFocus={homeStep === 1}
              onChange={(e) => setPlayerName(e.target.value)}
              style={{ textAlign: 'center', marginBottom: '16px' }}
            />

            <button onClick={handleCreateRoom} className="btn btn-primary btn-block" style={{ marginBottom: '12px' }}>
              สร้างห้องผจญภัย (สูงสุด 4 คน)
            </button>

            {!showJoinBox ? (
              <button
                onClick={() => setShowJoinBox(true)}
                className="btn btn-ghost btn-block"
                style={{ marginBottom: '14px', fontSize: '14px', padding: '13px' }}
              >
                เข้าร่วมห้องด้วยรหัส
              </button>
            ) : (
              <div className="join-row">
                <input
                  type="text"
                  className="cartoon-input"
                  placeholder="ใส่รหัส 6 หลัก"
                  value={joinInput}
                  maxLength={6}
                  onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                  style={{ flex: 1, textAlign: 'center', letterSpacing: '3px' }}
                />
                <button onClick={handleJoinRoom} className="btn btn-mint" style={{ padding: '12px 20px' }}>
                  เข้าห้อง
                </button>
              </div>
            )}

            <button onClick={() => setHomeStep(0)} className="link-btn" style={{ color: 'var(--ink-2)' }}>
              ↑ ย้อนกลับหน้าแรก
            </button>
          </div>
        </section>

      </div>

      {/* Footer */}
      <div className="home-footer">
        © 2026 THE ISLAND WITHIN — FIELD JOURNAL OF THE INNER SELF
      </div>
    </div>
  );
}
