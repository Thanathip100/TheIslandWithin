import React, { useEffect, useRef, useState } from 'react';
import { authApi, setToken } from '../api';
import { playWithSound, releaseSoundUnlock } from '../utils/videoSound';

export default function Auth({ onAuthSuccess }) {
  const authVideoRef = useRef(null);
  const [mode, setMode] = useState('login'); // login | register | forgot
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [registerName, setRegisterName] = useState('');
  const [registerUsername, setRegisterUsername] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirm, setRegisterConfirm] = useState('');

  const [forgotEmail, setForgotEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [devOtp, setDevOtp] = useState('');

  // วิดีโอพื้นหลังเล่นพร้อมเสียง (ถ้าเบราว์เซอร์บล็อกจะเล่นเงียบก่อนแล้วเปิดเสียงเมื่อมีการคลิกแรก)
  useEffect(() => {
    const video = authVideoRef.current;
    playWithSound(video);
    return () => releaseSoundUnlock(video);
  }, []);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setNotice('');
  };

  const resetForgotForm = () => {
    setOtp('');
    setNewPassword('');
    setConfirmNewPassword('');
    setOtpSent(false);
    setDevOtp('');
    setError('');
    setNotice('');
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await authApi.login({
        identifier: loginIdentifier.trim(),
        password: loginPassword
      });
      setToken(data.token);
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setError('');

    if (registerPassword !== registerConfirm) {
      setError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      return;
    }

    setBusy(true);
    try {
      const data = await authApi.register({
        displayName: registerName.trim(),
        username: registerUsername.trim(),
        email: registerEmail.trim(),
        password: registerPassword
      });
      setToken(data.token);
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRequestOtp = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const data = await authApi.forgotPassword({ email: forgotEmail.trim() });
      setOtpSent(true);
      setDevOtp(data.devOtp || '');
      setNotice(data.message || 'สร้างรหัส OTP แล้ว');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    setError('');

    if (newPassword !== confirmNewPassword) {
      setError('รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน');
      return;
    }

    setBusy(true);
    try {
      const data = await authApi.resetPassword({
        email: forgotEmail.trim(),
        otp: otp.trim(),
        newPassword
      });
      resetForgotForm();
      switchMode('login');
      setNotice(data.message || 'ตั้งรหัสผ่านใหม่สำเร็จ กรุณาเข้าสู่ระบบ');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="screen-scroll sky-bg">
      <video
        ref={authVideoRef}
        className="cartoon-video"
        loop
        playsInline
        src="/videos/home_bg2_loop.mp4"
        style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0, opacity: 0.5 }}
      />
      <div style={{ position: 'fixed', inset: 0, background: 'linear-gradient(180deg, rgba(195,244,255,0.35), rgba(255,242,189,0.6))', zIndex: 1 }} />

      <div className="auth-wrap">
        <div style={{ textAlign: 'center', marginBottom: '20px', position: 'relative', zIndex: 2 }}>
          <h1 className="display-title" style={{ fontSize: 'clamp(24px, 4vw, 32px)' }}>THE ISLAND WITHIN</h1>
          <p style={{ margin: '8px 0 0', fontSize: '14px', fontWeight: 700, color: 'var(--ink-2)' }}>
            เข้าสู่ระบบเพื่อเริ่มการผจญภัยและบันทึกผลของคุณ
          </p>
        </div>

        <div className="card auth-card" style={{ position: 'relative', zIndex: 2 }}>

          {mode !== 'forgot' && (
            <div style={{ display: 'flex', gap: '10px', marginBottom: '22px' }}>
              <button type="button" onClick={() => switchMode('login')} className={`tab${mode === 'login' ? ' is-active' : ''}`}>เข้าสู่ระบบ</button>
              <button type="button" onClick={() => switchMode('register')} className={`tab${mode === 'register' ? ' is-active' : ''}`}>สมัครสมาชิก</button>
            </div>
          )}

          {mode === 'forgot' && (
            <div style={{ marginBottom: '18px' }}>
              <h2 className="section-title" style={{ margin: '0 0 4px', fontSize: '22px' }}>ลืมรหัสผ่าน</h2>
              <p style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: 'var(--ink-2)' }}>รับรหัส OTP ทางอีเมลเพื่อตั้งรหัสผ่านใหม่</p>
            </div>
          )}

          {error && (
            <div className="alert alert-error" style={{ marginBottom: '14px' }}>
              ⚠️ {error}
            </div>
          )}

          {notice && (
            <div className="alert alert-notice" style={{ marginBottom: '14px' }}>
              ✅ {notice}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin}>
              <input type="text" className="cartoon-input" placeholder="ชื่อผู้ใช้ หรือ อีเมล" value={loginIdentifier} onChange={(e) => setLoginIdentifier(e.target.value)} autoComplete="username" required style={{ marginBottom: '12px' }} />
              <input type="password" className="cartoon-input" placeholder="รหัสผ่าน" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} autoComplete="current-password" required style={{ marginBottom: '16px' }} />

              <button type="submit" disabled={busy} className="btn btn-primary btn-block">
                {busy ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '12px' }}>
                <button type="button" onClick={() => { resetForgotForm(); switchMode('forgot'); }} className="link-btn">
                  ลืมรหัสผ่าน?
                </button>
              </div>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister}>
              <input type="text" className="cartoon-input" placeholder="ชื่อที่ใช้แสดงในเกม" value={registerName} onChange={(e) => setRegisterName(e.target.value)} style={{ marginBottom: '12px' }} />
              <input type="text" className="cartoon-input" placeholder="ชื่อผู้ใช้ (a-z, 0-9, _ .)" value={registerUsername} onChange={(e) => setRegisterUsername(e.target.value)} autoComplete="username" required style={{ marginBottom: '12px' }} />
              <input type="email" className="cartoon-input" placeholder="อีเมล" value={registerEmail} onChange={(e) => setRegisterEmail(e.target.value)} autoComplete="email" required style={{ marginBottom: '12px' }} />
              <input type="password" className="cartoon-input" placeholder="รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)" value={registerPassword} onChange={(e) => setRegisterPassword(e.target.value)} autoComplete="new-password" required style={{ marginBottom: '12px' }} />
              <input type="password" className="cartoon-input" placeholder="ยืนยันรหัสผ่าน" value={registerConfirm} onChange={(e) => setRegisterConfirm(e.target.value)} autoComplete="new-password" required style={{ marginBottom: '16px' }} />

              <button type="submit" disabled={busy} className="btn btn-primary btn-block">
                {busy ? 'กำลังสมัครสมาชิก...' : 'สมัครสมาชิก'}
              </button>
            </form>
          )}

          {mode === 'forgot' && !otpSent && (
            <form onSubmit={handleRequestOtp}>
              <input type="email" className="cartoon-input" placeholder="อีเมลที่ใช้สมัคร" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} autoComplete="email" required style={{ marginBottom: '16px' }} />

              <button type="submit" disabled={busy} className="btn btn-primary btn-block">
                {busy ? 'กำลังส่งรหัส OTP...' : 'รับรหัส OTP'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '12px' }}>
                <button type="button" onClick={() => switchMode('login')} className="link-btn">ย้อนกลับไปหน้าเข้าสู่ระบบ</button>
              </div>
            </form>
          )}

          {mode === 'forgot' && otpSent && (
            <form onSubmit={handleResetPassword}>
              {devOtp && (
                <div className="alert alert-warn" style={{ marginBottom: '14px', textAlign: 'center', fontSize: '14px' }}>
                  รหัส OTP (โหมดทดสอบ): <strong style={{ fontSize: '20px', letterSpacing: '4px' }}>{devOtp}</strong>
                  <div style={{ fontSize: '11px', color: 'var(--ink-2)', marginTop: '4px' }}>ระบบยังไม่ได้เชื่อมต่ออีเมลจริง จึงแสดงรหัสให้ที่นี่</div>
                </div>
              )}

              <p style={{ margin: '0 0 12px', fontSize: '12px', fontWeight: 600, color: 'var(--ink-2)' }}>
                รหัสมีอายุ 10 นาที · ขอรหัสใหม่ได้ทุก 60 วินาที
              </p>

              <input type="text" inputMode="numeric" maxLength={6} className="cartoon-input" placeholder="กรอกรหัส OTP 6 หลัก" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} required style={{ textAlign: 'center', letterSpacing: '6px', fontSize: '18px', marginBottom: '12px' }} />
              <input type="password" className="cartoon-input" placeholder="รหัสผ่านใหม่" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" required style={{ marginBottom: '12px' }} />
              <input type="password" className="cartoon-input" placeholder="ยืนยันรหัสผ่านใหม่" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} autoComplete="new-password" required style={{ marginBottom: '16px' }} />

              <button type="submit" disabled={busy} className="btn btn-primary btn-block">
                {busy ? 'กำลังบันทึก...' : 'ตั้งรหัสผ่านใหม่'}
              </button>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px' }}>
                <button type="button" onClick={() => { resetForgotForm(); switchMode('login'); }} className="link-btn">กลับหน้าเข้าสู่ระบบ</button>
                <button type="button" onClick={() => { setOtpSent(false); setDevOtp(''); setOtp(''); setNotice(''); }} className="link-btn">ขอรหัสใหม่</button>
              </div>
            </form>
          )}
        </div>

        <div style={{ marginTop: '18px', fontSize: '12px', fontWeight: 600, color: 'var(--ink-2)', position: 'relative', zIndex: 2 }}>
          © 2026 THE ISLAND WITHIN
        </div>
      </div>
    </div>
  );
}
