import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  getAudioState,
  setAudioVolume,
  subscribeAudio,
  toggleAudioMuted
} from '../utils/videoSound';

const VOLUME_PANEL_ID = 'sound-volume-panel';

/**
 * ปุ่มลำโพงลอยสำหรับปิด/เปิดเสียงและปรับความดังของวิดีโอทั้งเว็บ
 * - ชี้เมาส์ที่ปุ่มแล้วแผงปรับความดังจะเลื่อนออกมา
 * - คลิกปุ่มเพื่อปิด/เปิดเสียง
 * - รองรับการแตะบนมือถือ (แตะปุ่มแล้วแผงค้างไว้จนแตะด้านนอก)
 */
export default function SoundControl() {
  const audio = useSyncExternalStore(subscribeAudio, getAudioState, getAudioState);
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const muted = audio.muted || audio.volume <= 0;
  const volumePct = Math.round(audio.volume * 100);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={`sound-control${muted ? ' is-muted' : ''}${open ? ' is-open' : ''}`}
    >
      <button
        type="button"
        className="sound-toggle"
        onClick={toggleAudioMuted}
        onPointerDown={(event) => {
          // บนจอสัมผัส แตะปุ่มเพื่อให้แผงปรับความดังเปิดค้างไว้ด้วย
          if (event.pointerType && event.pointerType !== 'mouse') setOpen(true);
        }}
        aria-label={muted ? 'เปิดเสียง' : 'ปิดเสียง'}
        aria-controls={VOLUME_PANEL_ID}
        title={muted ? 'เปิดเสียง' : 'ปิดเสียง'}
      >
        <svg className="sound-icon" viewBox="0 0 32 32" aria-hidden="true">
          <path
            d="M4.5 12.2h5.2l6.6-5.5v18.6l-6.6-5.5H4.5z"
            fill="var(--paper)"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {muted ? (
            <path
              d="M21.3 12.2l6.2 8.2M27.5 12.2l-6.2 8.2"
              fill="none"
              stroke="var(--coral-deep)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          ) : (
            <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M20.2 12.5c1.9 1.9 1.9 5.1 0 7" />
              <path d="M23.4 9.5c3.4 3.4 3.4 9 0 12.4" />
            </g>
          )}
        </svg>
      </button>

      <div
        id={VOLUME_PANEL_ID}
        className="sound-panel"
        role="group"
        aria-label="ปรับความดังเสียง"
      >
        <span className="sound-panel-label">{muted ? 'ปิดเสียง' : 'ความดัง'}</span>
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={volumePct}
          onChange={(event) => setAudioVolume(Number(event.target.value) / 100)}
          className="sound-slider"
          style={{ '--sound-fill': `${volumePct}%` }}
          aria-label="ระดับความดังเสียง"
          aria-valuetext={`${volumePct}%`}
        />
        <span className="sound-panel-value">{volumePct}%</span>
      </div>
    </div>
  );
}
