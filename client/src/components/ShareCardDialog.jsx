import React, { useEffect, useRef, useState } from 'react';
import { getMbtiTypeInfo } from '../data/mbtiTypes';
import {
  SHARE_CARD_FONTS,
  SHARE_CARD_HEIGHT,
  SHARE_CARD_WIDTH,
  loadCharacterFrame,
  renderShareCard
} from '../utils/shareCard';

function buildFileName(type, playerName) {
  const code = String(type || 'MBTI').toUpperCase();
  const safeName = String(playerName || '')
    .trim()
    .replace(/[\\/:*?"<>|\s]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
  return `THE-ISLAND-WITHIN-${code}${safeName ? `-${safeName}` : ''}.png`;
}

/**
 * หน้าต่าง "การ์ดแชร์ผลลัพธ์"
 * - แสดงตัวอย่างการ์ดที่วาดบน <canvas> ขนาด 1080×1560 (ตรงกับไฟล์ที่บันทึก)
 * - บันทึกเป็น PNG ลงเครื่องได้ทั้งคอมพิวเตอร์และมือถือ
 * - บนอุปกรณ์ที่รองรับ Web Share API จะมีปุ่มแชร์/บันทึกลงอัลบั้มเพิ่มให้
 */
export default function ShareCardDialog({ open, onClose, finalType, pairs, playerName }) {
  const dialogRef = useRef(null);
  const canvasRef = useRef(null);
  const savedTimerRef = useRef(null);
  const [status, setStatus] = useState('loading');
  const [cardBlob, setCardBlob] = useState(null);
  const [canShare, setCanShare] = useState(false);
  const [saved, setSaved] = useState(false);

  const typeInfo = getMbtiTypeInfo(finalType);
  const typeCode = typeInfo?.code || String(finalType || '').trim().toUpperCase() || 'MBTI';
  const fileName = buildFileName(typeCode, playerName);

  // เปิด/ปิด native modal dialog (ได้ focus trap + ปิดด้วย Escape ฟรี)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // รีเซ็ตสถานะทุกครั้งที่เปิดใหม่
  useEffect(() => {
    if (!open) return undefined;
    setSaved(false);
    setStatus('loading');
    setCardBlob(null);
    setCanShare(false);
    return () => {
      if (savedTimerRef.current) {
        clearTimeout(savedTimerRef.current);
        savedTimerRef.current = null;
      }
    };
  }, [open]);

  // วาดการ์ดเมื่อเปิดหน้าต่าง
  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;

    (async () => {
      try {
        const canvas = canvasRef.current;
        if (!canvas) return;

        // รอฟอนต์และเฟรมวิดีโอตัวละครให้พร้อมก่อนวาดลง canvas
        if (typeof document !== 'undefined' && document.fonts) {
          await Promise.all(
            SHARE_CARD_FONTS.map((font) => document.fonts.load(font).catch(() => null))
          );
          await document.fonts.ready.catch(() => null);
        }
        const photo = await loadCharacterFrame(typeCode);
        if (cancelled) return;

        renderShareCard(canvas, {
          finalType: typeCode,
          pairs,
          playerName,
          photo
        });

        const blob = await new Promise((resolve) => {
          try {
            canvas.toBlob(resolve, 'image/png');
          } catch {
            resolve(null);
          }
        });
        if (cancelled) return;

        setCardBlob(blob);

        let shareSupported = false;
        if (blob) {
          try {
            const file = new File([blob], fileName, { type: 'image/png' });
            shareSupported =
              typeof navigator.share === 'function' &&
              typeof navigator.canShare === 'function' &&
              navigator.canShare({ files: [file] });
          } catch {
            shareSupported = false;
          }
        }
        if (cancelled) return;
        setCanShare(Boolean(shareSupported));
        setStatus('ready');
      } catch (error) {
        console.warn('สร้างการ์ดแชร์ผลลัพธ์ไม่สำเร็จ:', error);
        if (!cancelled) setStatus('error');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, typeCode, pairs, playerName, fileName]);

  // บันทึกไฟล์ PNG ลงเครื่อง
  const handleSave = () => {
    if (!cardBlob) return;

    const url = URL.createObjectURL(cardBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 6000);

    setSaved(true);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => setSaved(false), 2600);
  };

  // แชร์ผ่าน native share sheet (มือถือสามารถเลือก "บันทึกรูปภาพ" ได้)
  const handleNativeShare = async () => {
    if (!cardBlob) return;
    try {
      const file = new File([cardBlob], fileName, { type: 'image/png' });
      await navigator.share({
        files: [file],
        title: `THE ISLAND WITHIN — ${typeCode}`,
        text: typeInfo
          ? `ผลการวิเคราะห์ตัวตนของฉัน: ${typeInfo.code} — ${typeInfo.thName} (${typeInfo.alias})`
          : 'THE ISLAND WITHIN'
      });
    } catch (error) {
      if (error?.name !== 'AbortError') {
        console.warn('แชร์การ์ดไม่สำเร็จ:', error);
      }
    }
  };

  const isReady = status === 'ready' && Boolean(cardBlob);

  return (
    <dialog
      ref={dialogRef}
      className="share-dialog"
      aria-labelledby="share-dialog-title"
      onClose={() => {
        if (open) onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="share-dialog-card">
        <div className="share-dialog-head">
          <div>
            <span className="share-dialog-kicker">FIELD NOTE · SHARE CARD</span>
            <h2 id="share-dialog-title" className="share-dialog-title">
              การ์ดแชร์ผลลัพธ์
            </h2>
          </div>
          <button
            type="button"
            className="share-dialog-close"
            onClick={onClose}
            aria-label="ปิดการ์ดแชร์ผลลัพธ์"
          >
            ×
          </button>
        </div>

        <div className="share-card-preview" aria-busy={status === 'loading'}>
          <canvas
            ref={canvasRef}
            className="share-card-canvas"
            width={SHARE_CARD_WIDTH}
            height={SHARE_CARD_HEIGHT}
            role="img"
            aria-label={
              typeInfo
                ? `การ์ดแชร์ผลลัพธ์ MBTI ${typeInfo.code} ${typeInfo.thName}`
                : 'การ์ดแชร์ผลลัพธ์ MBTI'
            }
          >
            การ์ดแชร์ผลลัพธ์ MBTI
          </canvas>

          {status === 'loading' && (
            <div className="share-card-status" role="status">
              กำลังสร้างการ์ด...
            </div>
          )}
          {status === 'error' && (
            <div className="share-card-status is-error" role="alert">
              สร้างการ์ดไม่สำเร็จ กรุณาลองใหม่อีกครั้ง
            </div>
          )}
        </div>

        <div className="share-dialog-actions">
          <button
            type="button"
            className="btn btn-primary share-save-btn"
            onClick={handleSave}
            disabled={!isReady}
          >
            {saved ? 'บันทึกการ์ดแล้ว ✓' : 'บันทึกการ์ดลงเครื่อง'}
          </button>

          {canShare && (
            <button
              type="button"
              className="btn btn-mint share-native-btn"
              onClick={handleNativeShare}
              disabled={!isReady}
            >
              แชร์ / บันทึกในอัลบั้ม
            </button>
          )}
        </div>

        <p className="share-dialog-hint">
          การ์ดจะถูกบันทึกเป็นไฟล์รูปภาพ PNG ความละเอียดสูง ใช้ได้ทั้งคอมพิวเตอร์และมือถือ
          {canShare ? ' — บนมือถือสามารถกดปุ่มแชร์แล้วเลือก "บันทึกรูปภาพ" เพื่อเก็บลงอัลบั้มได้เลย' : ''}
        </p>
      </div>
    </dialog>
  );
}
