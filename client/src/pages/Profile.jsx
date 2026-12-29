import React, { useEffect, useRef, useState } from 'react';
import { resultApi } from '../api';
import ResultSummary from '../components/ResultSummary';
import { playWithSound, releaseSoundUnlock } from '../utils/videoSound';

function formatDate(isoString) {
  try {
    return new Date(isoString).toLocaleString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return isoString;
  }
}

function PairRow({ pair }) {
  const firstDominant = pair.dominant === pair.dim1;
  return (
    <span className="pair-card pair-card-sm">
      <span className="pair-labels pair-labels-sm">
        <span style={{ color: firstDominant ? 'var(--mint-deep)' : 'var(--ink-2)', fontWeight: firstDominant ? 700 : 500 }}>{pair.dim1} {pair.pct1}%</span>
        <span style={{ color: !firstDominant ? 'var(--coral-deep)' : 'var(--ink-2)', fontWeight: !firstDominant ? 700 : 500 }}>{pair.pct2}% {pair.dim2}</span>
      </span>
      <span className="pair-track pair-track-sm">
        <span style={{ display: 'block', width: `${pair.pct1}%`, height: '100%', background: firstDominant ? 'linear-gradient(90deg, var(--mint), var(--blue))' : 'rgba(46, 196, 182, 0.35)' }} />
        <span style={{ display: 'block', width: `${pair.pct2}%`, height: '100%', background: !firstDominant ? 'linear-gradient(90deg, var(--coral), var(--pink))' : 'rgba(255, 107, 107, 0.35)' }} />
      </span>
    </span>
  );
}

export default function Profile({ user, onBack, onLogout }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const dialogRef = useRef(null);
  const bgVideoRef = useRef(null);

  useEffect(() => {
    const video = bgVideoRef.current;
    playWithSound(video);
    return () => releaseSoundUnlock(video);
  }, []);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const data = await resultApi.list();
        if (active) setResults(data.results || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // เปิด/ปิด native modal dialog ตามรายการประวัติที่ถูกเลือก
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selected && !dialog.open) dialog.showModal();
    if (!selected && dialog.open) dialog.close();
  }, [selected]);

  // Fallback light-dismiss สำหรับเบราว์เซอร์ที่ยังไม่รองรับ closedby
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return undefined;

    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };
    let pressedOutside = false;
    const onPointerDown = (event) => {
      pressedOutside = isOutside(event);
    };
    const onPointerUp = (event) => {
      if (pressedOutside && isOutside(event)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const totalTests = results.length;
  const latestResult = totalTests > 0 ? results[0].result : '-';
  const displayName = user?.displayName || user?.username || 'ผู้รอดชีวิต';

  const closeDialog = () => {
    if (dialogRef.current?.open) dialogRef.current.close();
  };

  return (
    <div className="screen-scroll sky-bg">
      <video
        ref={bgVideoRef}
        className="cartoon-video"
        loop
        playsInline
        src="/videos/homeupdate_loop.mp4"
        style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4, zIndex: 0 }}
      />
      <div style={{ position: 'fixed', inset: 0, background: 'linear-gradient(180deg, rgba(195,244,255,0.4), rgba(255,242,189,0.72))', zIndex: 1 }} />

      <div className="profile-wrap">

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '22px', flexWrap: 'wrap' }}>
          <button onClick={onBack} className="btn btn-ghost" style={{ padding: '9px 18px', fontSize: '14px' }}>
            ← กลับหน้าหลัก
          </button>
          <button onClick={onLogout} className="btn" style={{ padding: '9px 18px', fontSize: '14px', background: '#ffe1e6', color: '#a3203a' }}>
            ออกจากระบบ
          </button>
        </div>

        {/* ข้อมูลผู้ใช้ */}
        <div className="card card-sm" style={{ padding: '26px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
            <div className="avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: '180px' }}>
              <div style={{ fontSize: '22px', fontWeight: 700 }}>{displayName}</div>
              <div style={{ fontSize: '13px', color: 'var(--ink-2)', fontWeight: 600 }}>@{user?.username} • {user?.email}</div>
              <div style={{ fontSize: '12px', color: 'var(--ink-2)', marginTop: '2px' }}>สมาชิกตั้งแต่ {formatDate(user?.createdAt)}</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '22px' }}>
            <div className="stat-box">
              <div style={{ fontSize: '12px', color: 'var(--ink-2)', fontWeight: 600 }}>ทำแบบทดสอบแล้ว</div>
              <div className="stat-value" style={{ color: 'var(--mint-deep)' }}>{totalTests} ครั้ง</div>
            </div>
            <div className="stat-box">
              <div style={{ fontSize: '12px', color: 'var(--ink-2)', fontWeight: 600 }}>ผลล่าสุด</div>
              <div className="stat-value" style={{ color: 'var(--coral-deep)' }}>{latestResult}</div>
            </div>
          </div>
        </div>

        {/* ประวัติการทำแบบทดสอบ */}
        <div className="card card-sm" style={{ padding: '24px' }}>
          <h2 className="section-title" style={{ margin: '0 0 16px', fontSize: '20px', color: 'var(--purple-deep)' }}>ประวัติการทำแบบทดสอบ</h2>

          {loading && <div style={{ textAlign: 'center', padding: '24px', color: 'var(--ink-2)', fontWeight: 600 }}>กำลังโหลดประวัติ...</div>}

          {!loading && error && (
            <div className="alert alert-error">
              ⚠️ {error}
            </div>
          )}

          {!loading && !error && totalTests === 0 && (
            <div style={{ textAlign: 'center', padding: '30px 16px', color: 'var(--ink-2)', fontWeight: 600 }}>
              <div>ยังไม่มีประวัติการทำแบบทดสอบ</div>
              <div style={{ fontSize: '13px', marginTop: '4px' }}>กลับไปเริ่มการผจญภัยเพื่อสร้างผลลัพธ์แรกของคุณ</div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {results.map((entry, index) => (
              <button
                key={entry.id}
                type="button"
                className="history-item history-item-btn"
                onClick={() => setSelected({ entry, number: totalTests - index })}
              >
                <span className="history-head">
                  <span className="history-head-left">
                    <span className="history-count">ครั้งที่ {totalTests - index}</span>
                    <span className="result-badge">{entry.result}</span>
                  </span>
                  <span className="history-head-right">
                    <span className="history-date">{formatDate(entry.createdAt)}</span>
                    <span className="history-cta">ดูผลลัพธ์ →</span>
                  </span>
                </span>
                <span className="history-pairs">
                  {(entry.pairs || []).map((pair, pairIndex) => (
                    <PairRow key={pairIndex} pair={pair} />
                  ))}
                </span>
              </button>
            ))}
          </div>
        </div>

      </div>

      <dialog
        ref={dialogRef}
        className="result-dialog"
        aria-labelledby="history-dialog-title"
        onClose={() => setSelected(null)}
        {...{ closedby: 'any' }}
      >
        {selected && (
          <div className="result-dialog-card">
            <button
              type="button"
              className="dialog-close"
              onClick={closeDialog}
              aria-label="ปิดหน้าต่างผลลัพธ์"
            >
              ×
            </button>
            <ResultSummary
              finalType={selected.entry.result}
              pairs={selected.entry.pairs}
              playerName={displayName}
              meta={`ครั้งที่ ${selected.number} · ${formatDate(selected.entry.createdAt)}`}
              titleId="history-dialog-title"
            />
          </div>
        )}
      </dialog>
    </div>
  );
}
