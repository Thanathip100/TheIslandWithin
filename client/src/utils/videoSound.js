/**
 * ระบบเสียงกลางของวิดีโอทั้งเว็บ
 *
 * - จำค่าปิด/เปิดเสียงและระดับความดังไว้ใน localStorage
 * - วิดีโอทุกตัวที่เล่นผ่าน playWithSound จะใช้ค่ากลางชุดเดียวกัน
 * - ถ้าเบราว์เซอร์บล็อกการเล่นอัตโนมัติแบบมีเสียง จะเล่นเงียบไปก่อน
 *   แล้วค่อยเปิดเสียงเองเมื่อผู้ใช้คลิก/แตะ/กดปุ่มครั้งแรก
 */

const AUDIO_STORAGE_KEY = 'island-within:audio-prefs';
const DEFAULT_AUDIO_STATE = Object.freeze({ muted: false, volume: 1 });

// เหตุการณ์ที่ถือเป็นการโต้ตอบของผู้ใช้ (ใช้ปลดล็อกเสียง)
const UNLOCK_EVENTS = ['pointerdown', 'touchend', 'click', 'keydown'];

function clampVolume(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_AUDIO_STATE.volume;
  return Math.min(1, Math.max(0, num));
}

function readStoredAudioState() {
  if (typeof window === 'undefined') return { ...DEFAULT_AUDIO_STATE };

  try {
    const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_STATE };

    const parsed = JSON.parse(raw);
    const volume = clampVolume(parsed?.volume);
    const muted = Boolean(parsed?.muted) || volume <= 0;
    return { muted, volume };
  } catch {
    return { ...DEFAULT_AUDIO_STATE };
  }
}

let audioState = readStoredAudioState();
const audioListeners = new Set();
const trackedVideos = new Set();

export function getAudioState() {
  return audioState;
}

export function subscribeAudio(listener) {
  audioListeners.add(listener);
  return () => audioListeners.delete(listener);
}

function isEffectivelyMuted() {
  return audioState.muted || audioState.volume <= 0;
}

function persistAudioState() {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(audioState));
  } catch {
    // เบราว์เซอร์ปิด localStorage อยู่ ก็ยังใช้ค่าในหน่วยความจำต่อได้
  }
}

function setVideoVolume(video) {
  try {
    video.volume = clampVolume(audioState.volume);
  } catch {
    // บางเบราว์เซอร์ยังไม่พร้อมให้ตั้ง volume
  }
}

// ถอดตัวดักเหตุการณ์เปิดเสียงออก (ไม่เปลี่ยน token)
function detachUnlock(video) {
  const unlock = video && video._soundUnlock;
  if (!unlock) return;

  for (const eventName of UNLOCK_EVENTS) {
    window.removeEventListener(eventName, unlock, true);
  }
  video._soundUnlock = null;
}

// อัปเดตวิดีโอที่กำลังใช้งานอยู่ทุกตัวให้ตรงกับค่ากลาง
function applyAudioPrefsToTrackedVideos() {
  const muted = isEffectivelyMuted();

  for (const video of Array.from(trackedVideos)) {
    if (!video || !video.isConnected) {
      trackedVideos.delete(video);
      continue;
    }

    setVideoVolume(video);
    detachUnlock(video);
    video.muted = muted;
  }
}

function commitAudioState(nextState) {
  const volume = clampVolume(nextState.volume);
  const muted = Boolean(nextState.muted) || volume <= 0;

  if (audioState.muted === muted && Math.abs(audioState.volume - volume) < 0.0001) return;

  audioState = { muted, volume };
  persistAudioState();
  applyAudioPrefsToTrackedVideos();

  for (const listener of Array.from(audioListeners)) {
    listener();
  }
}

/** สลับปิด/เปิดเสียงทั้งหมด */
export function toggleAudioMuted() {
  if (!isEffectivelyMuted()) {
    commitAudioState({ muted: true, volume: audioState.volume });
    return;
  }

  // ถ้าความดังถูกปรับไว้ที่ 0 ให้กลับมาเป็นระดับเริ่มต้น
  const volume = audioState.volume > 0 ? audioState.volume : DEFAULT_AUDIO_STATE.volume;
  commitAudioState({ muted: false, volume });
}

/** ปรับความดังทั้งหมด (0 - 1) */
export function setAudioVolume(value) {
  const volume = clampVolume(value);
  commitAudioState({ muted: volume <= 0, volume });
}

/**
 * ยกเลิกการรอเปิดเสียงของวิดีโอนี้ (เช่น ตอนหยุด/ซ่อนวิดีโอ)
 * เพื่อไม่ให้ตัวดักเหตุการณ์ไปสั่งเล่นวิดีโอที่หยุดไปแล้วอีก
 */
export function releaseSoundUnlock(video) {
  if (!video) return;
  video._soundToken = (video._soundToken || 0) + 1;
  detachUnlock(video);
  trackedVideos.delete(video);
}

export function playWithSound(video) {
  if (!video) return;

  // ยกเลิกตัวดักเดิม และออก token ใหม่ให้ความพยายามเล่นครั้งก่อน ๆ เป็นโมฆะ
  detachUnlock(video);
  trackedVideos.add(video);
  const token = (video._soundToken || 0) + 1;
  video._soundToken = token;
  setVideoVolume(video);

  // ถ้าผู้ใช้ปิดเสียงอยู่: เล่นภาพไปเงียบ ๆ ก่อน
  if (isEffectivelyMuted()) {
    video.muted = true;
    try {
      const silent = video.play();
      if (silent && typeof silent.catch === 'function') silent.catch(() => {});
    } catch {
      // ปล่อยผ่าน
    }
    return;
  }

  video.muted = false;

  let attempt;
  try {
    attempt = video.play();
  } catch {
    return;
  }
  if (!attempt || typeof attempt.then !== 'function') return;

  attempt.catch((error) => {
    // ถ้า play() ถูกขัดจังหวะเพราะมีการสั่ง pause/เปลี่ยน src ให้หยุดเงียบ ๆ
    if (!video.isConnected || video._soundToken !== token) return;
    if (error && error.name === 'AbortError') return;

    // ถูกบล็อก: เล่นแบบเงียบก่อนเพื่อไม่ให้วิดีโอค้างที่เฟรมแรก
    video.muted = true;
    try {
      const silent = video.play();
      if (silent && typeof silent.catch === 'function') silent.catch(() => {});
    } catch {
      return;
    }

    // ถ้าผู้ใช้ปิดเสียงไว้แล้ว ไม่ต้องรอปลดล็อก
    if (isEffectivelyMuted()) return;

    // รอผู้ใช้คลิก/แตะ/กดปุ่มครั้งถัดไป แล้วค่อยเปิดเสียง
    const armUnlock = () => {
      detachUnlock(video);
      if (!video.isConnected || video.paused || video._soundToken !== token) return;

      const unlock = () => {
        detachUnlock(video);
        if (!video.isConnected || video.paused || video._soundToken !== token) return;

        if (isEffectivelyMuted()) {
          video.muted = true;
          return;
        }

        setVideoVolume(video);
        video.muted = false;
        const retry = video.play();
        if (retry && typeof retry.catch === 'function') {
          retry.catch(() => {
            if (!video.isConnected || video.paused || video._soundToken !== token) return;

            // ยังเปิดเสียงไม่ได้ก็กลับไปเล่นแบบเงียบต่อ ไม่ให้ภาพค้าง แล้วรอจังหวะถัดไป
            video.muted = true;
            try {
              const silentRetry = video.play();
              if (silentRetry && typeof silentRetry.catch === 'function') silentRetry.catch(() => {});
            } catch {
              // ปล่อยผ่าน
            }
            if (!isEffectivelyMuted()) armUnlock();
          });
        }
      };

      video._soundUnlock = unlock;
      for (const eventName of UNLOCK_EVENTS) {
        window.addEventListener(eventName, unlock, true);
      }
    };

    armUnlock();
  });
}
