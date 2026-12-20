import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import HoverVideo from '../components/HoverVideo';
import TypewriterText from '../components/TypewriterText';
import { getResultVideo } from '../data/resultVideos';
import { playWithSound, releaseSoundUnlock } from '../utils/videoSound';

// ระยะเวลาเฟดวิดีโอ (ต้องตรงกับ transition opacity ใน CSS/สไตล์)
const VIDEO_FADE_MS = 500;

export default function GameRoom({
  currentScenario,
  isVideoEnded,
  setIsVideoEnded,
  isScenarioEnded,
  setIsScenarioEnded,
  scenarioVideoRef,
  currentIndex,
  isQuestionZoomingOut,
  isWaitingForOthers,
  answeredCount,
  totalPlayersInRoom,
  players,
  playerName,
  totalScenarios,
  answerTimeLeft,
  handleSelectChoice,
  answerVideoUrl,
  selectedChoice,
  handleAnswerVideoEnded,
  handleAnswerVideoError
}) {
  const answerVideoRef = useRef(null);

  // สถานะการเฟดวิดีโอ: วิดีโอโจทย์ (ฉากเหตุการณ์) และวิดีโอผลลัพธ์หลังเลือกคำตอบ
  const [isScenarioVideoVisible, setIsScenarioVideoVisible] = useState(false);
  const [answerVideoOpacity, setAnswerVideoOpacity] = useState(0);
  const [isAnswerVideoLeaving, setIsAnswerVideoLeaving] = useState(false);
  const answerLeavingRef = useRef(false);
  const answerLeaveTimerRef = useRef(null);

  const isScenarioVideoActive = !isVideoEnded && !isScenarioEnded && !isWaitingForOthers;
  // ฉากมืดรองรับการเฟด: โชว์ตลอดช่วงวิดีโอโจทย์/จบเหตุการณ์ และช่วงวิดีโอคำตอบ
  const showVideoStage = !isVideoEnded || Boolean(answerVideoUrl);

  // วิดีโอโจทย์: เฟดเข้าเมื่อเริ่มเล่นฉากใหม่ และเฟดออกเมื่อวิดีโอจบ/ถูกข้าม
  useLayoutEffect(() => {
    if (!isScenarioVideoActive) {
      setIsScenarioVideoVisible(false);
      return undefined;
    }

    setIsScenarioVideoVisible(false);
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setIsScenarioVideoVisible(true));
    });

    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [isScenarioVideoActive, currentScenario?.videoUrl]);

  // วิดีโอผลลัพธ์ตามคำตอบที่เลือก: เล่นพร้อมเสียง + เฟดเข้าเมื่อเริ่มคลิปใหม่
  useEffect(() => {
    const video = answerVideoRef.current;
    if (!answerVideoUrl || !video) return undefined;

    playWithSound(video);
    return () => releaseSoundUnlock(video);
  }, [answerVideoUrl]);

  useLayoutEffect(() => {
    if (answerLeaveTimerRef.current) {
      clearTimeout(answerLeaveTimerRef.current);
      answerLeaveTimerRef.current = null;
    }
    answerLeavingRef.current = false;
    setIsAnswerVideoLeaving(false);
    setAnswerVideoOpacity(0);

    if (!answerVideoUrl) return undefined;

    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setAnswerVideoOpacity(1));
    });

    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [answerVideoUrl]);

  // ยกเลิกตัวจับเวลาเฟดออกเมื่อคอมโพเนนต์ถูกปิด
  useEffect(() => () => {
    if (answerLeaveTimerRef.current) {
      clearTimeout(answerLeaveTimerRef.current);
      answerLeaveTimerRef.current = null;
    }
  }, []);

  if (!currentScenario) return null;

  // วิดีโอคำตอบเล่นจบหรือถูกข้าม: เฟดวิดีโอออกก่อน แล้วค่อยแจ้งแม่เพื่อไปข้อถัดไป
  const handleAnswerVideoLeave = () => {
    const video = answerVideoRef.current;
    if (!answerVideoUrl || answerLeavingRef.current) return;

    answerLeavingRef.current = true;
    setIsAnswerVideoLeaving(true);
    setAnswerVideoOpacity(0);

    if (video) {
      releaseSoundUnlock(video);
      video.pause();
    }

    answerLeaveTimerRef.current = setTimeout(() => {
      answerLeaveTimerRef.current = null;
      handleAnswerVideoEnded();
    }, VIDEO_FADE_MS);
  };

  // กด "ข้ามคลิป" ระหว่างดูเหตุการณ์ -> หยุดวิดีโอแล้วขึ้นตัวเลือก "ไปตอบเลย / ดูใหม่"
  const handleSkipVideo = () => {
    if (scenarioVideoRef.current) {
      releaseSoundUnlock(scenarioVideoRef.current);
      scenarioVideoRef.current.pause();
    }
    setIsScenarioEnded(true);
  };

  // กด "ไปตอบเลย" จากหน้าจบเหตุการณ์ -> เข้าหน้าตอบคำถาม (เหลือแค่ตัวหนังสือ ไม่มีวิดีโอ)
  const handleGoToAnswer = () => {
    setIsScenarioEnded(false);
    setIsVideoEnded(true);
  };

  // กด "ดูใหม่" / "ดูเหตุการณ์นี้อีกครั้ง" -> ดูวิดีโอเหตุการณ์เดิมตั้งแต่ต้น
  // (App.jsx จะสั่งเล่นพร้อมเสียงและรีเซ็ตเวลาเมื่อสถานะเปลี่ยน)
  const handleReplayVideo = () => {
    setIsVideoEnded(false);
    setIsScenarioEnded(false);
  };

  return (
    <div className="screen sky-bg" style={{ zIndex: 9999 }}>

      {/* ฉากมืดสำหรับรองรับการเฟดวิดีโอ */}
      <div
        className="game-video-stage"
        aria-hidden="true"
        style={{ opacity: showVideoStage ? 1 : 0 }}
      />

      {/* 1. วิดีโอพื้นหลัง: เฟดเข้าเมื่อเริ่มเล่น, เฟดออกตอนจบ/ข้าม, ซ่อนตอนตอบคำถาม */}
      <video
        ref={scenarioVideoRef}
        key={currentScenario.videoUrl}
        src={currentScenario.videoUrl}
        playsInline
        controls={false}
        onEnded={() => setIsScenarioEnded(true)}
        style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover',
          zIndex: 1,
          transform: (currentIndex === 0 && isQuestionZoomingOut) ? 'scale(1.15)' : 'scale(1)',
          opacity: isScenarioVideoVisible ? 1 : 0,
          pointerEvents: isScenarioVideoActive ? 'auto' : 'none',
          filter: isScenarioEnded
            ? 'blur(3px) brightness(0.58) saturate(1.2)'
            : 'saturate(1.3) brightness(1.1)',
          transition: `filter 0.6s ease, opacity ${VIDEO_FADE_MS}ms ease, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)`
        }}
      />

      {/* 2. UI ตอนวิดีโอกำลังเล่น (แสดงข้อความสถานการณ์ + ปุ่มข้ามคลิป) */}
      {!isVideoEnded && !isScenarioEnded && !isWaitingForOthers && (
        <>
          <div className="pill pill-yellow scene-label">
            เหตุการณ์ที่ {currentIndex + 1} จาก {totalScenarios}
          </div>

          {/* ข้อความคำถาม/สถานการณ์ พิมพ์ทีละตัวระหว่างวิดีโอกำลังเล่น */}
          <div className="video-question" key={`question-${currentScenario.id}`}>
            <TypewriterText
              as="h2"
              className="video-question-title"
              text={currentScenario.title}
              speed={32}
            />
            <TypewriterText
              as="p"
              className="video-question-desc"
              text={currentScenario.description}
              speed={24}
              startDelay={currentScenario.title.length * 32 + 320}
            />
          </div>

          <button
            onClick={handleSkipVideo}
            className="btn btn-ghost skip-btn"
            style={{ padding: '9px 20px', fontSize: '14px' }}
          >
            ข้ามคลิป →
          </button>
        </>
      )}

      {/* 2.5 หน้าจอจบเหตุการณ์: หยุดรอให้เลือก "ไปตอบเลย" หรือ "ดูใหม่" */}
      {isScenarioEnded && !isVideoEnded && !isWaitingForOthers && (
        <div className="scenario-end-overlay">
          <div className="scenario-end-card card pop-in">
            <div className="pill pill-yellow scenario-end-pill">
              เหตุการณ์ที่ {currentIndex + 1} จาก {totalScenarios} จบแล้ว
            </div>
            <h2 className="scenario-end-title">{currentScenario.title}</h2>
            <p className="scenario-end-story">{currentScenario.description}</p>
            <p className="scenario-end-desc">
              จะไปตอบคำถามต่อเลย หรือขอดูเหตุการณ์นี้อีกครั้ง?
            </p>
            <p className="scenario-end-warning" role="note">
              หลังกดไปตอบคำถาม คุณมีเวลาเลือกคำตอบเพียง <strong>10 วินาที</strong> ต่อข้อ
              ถ้าตอบไม่ทันจะต้องกลับไปหน้าแรกเพื่อเริ่มต้นการผจญภัยใหม่
            </p>
            <div className="scenario-end-actions">
              <button onClick={handleGoToAnswer} className="btn btn-primary">
                ไปตอบเลย →
              </button>
              <button onClick={handleReplayVideo} className="btn btn-ghost">
                ดูใหม่ ↺
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. UI ตอนตอบคำถาม (เหลือแค่ตัวหนังสือ ไม่มีวิดีโอ) — ซ่อนระหว่างแสดงวิดีโอคำตอบ */}
      {isVideoEnded && !answerVideoUrl && (
        <div className="qa-overlay">
          <div className="qa-card card">

            {isWaitingForOthers ? (
              // 3.1 หน้าจอรอเพื่อนคนอื่นตอบ
              <div style={{ padding: '24px 10px' }}>
                <h3 className="section-title" style={{ fontSize: '23px', margin: '0 0 10px', color: 'var(--purple-deep)' }}>บันทึกการตัดสินใจของคุณแล้ว!</h3>
                <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--ink-2)', margin: '0 0 20px' }}>กำลังรอผู้ร่วมเดินทางตอบให้ครบทุกคนก่อนก้าวสู่เหตุการณ์ต่อไป...</p>
                <div className="waiting-count">
                  ตอบแล้ว {answeredCount} / {totalPlayersInRoom || players.length} คน
                </div>
              </div>
            ) : (
              // 3.2 หน้าจอคำถามและตัวเลือก (ตัวหนังสือล้วน)
              <>
                <div className="qa-meta">
                  <span>เหตุการณ์ที่ {currentIndex + 1} / {totalScenarios}</span>
                  <span>ผู้รอดชีวิต: {playerName}</span>
                </div>

                {/* เวลานับถอยหลังในการตอบคำถาม */}
                <div
                  className={`qa-timer${answerTimeLeft <= 3 ? ' is-danger' : ''}`}
                  role="timer"
                  aria-label={`เหลือเวลาตอบ ${answerTimeLeft} วินาที`}
                >
                  <span className="qa-timer-label">เวลาตอบคำถาม</span>
                  <span className="qa-timer-value">{answerTimeLeft}</span>
                  <span className="qa-timer-unit">วินาที</span>
                </div>

                <div className="qa-body">
                  <div className="qa-copy">
                    <h2 className="qa-title">{currentScenario.title}</h2>
                    <p className="qa-desc">
                      {currentScenario.description}
                    </p>
                  </div>
                </div>

                {/* ตัวเลือก: วิดีโอพรีวิวผลลัพธ์ (ภาพนิ่ง เล่นเมื่อ hover) */}
                <div className="choices">
                  {currentScenario.choices.map((choice, idx) => {
                    const previewSrc = getResultVideo(currentScenario.id, idx, choice);
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectChoice(choice, idx)}
                        className="choice-btn"
                      >
                        <span className="choice-media" aria-hidden="true">
                          <HoverVideo key={previewSrc} src={previewSrc} active={!answerVideoUrl} />
                          <span className="media-play" />
                        </span>
                        <span className="choice-text">{choice.text}</span>
                      </button>
                    );
                  })}
                </div>

                {/* ปุ่มดูวิดีโอเหตุการณ์ซ้ำ */}
                <button onClick={handleReplayVideo} className="link-btn">
                  ดูเหตุการณ์นี้อีกครั้ง
                </button>
              </>
            )}

          </div>
        </div>
      )}

      {/* 4. วิดีโอผลลัพธ์ตามคำตอบที่เลือก (เฟดเข้าเมื่อเริ่มเล่น, เฟดออกเมื่อจบ/ข้าม แล้วจึงไปข้อถัดไป) */}
      {answerVideoUrl && (
        <div
          className={`answer-video-layer${answerVideoOpacity ? ' is-visible' : ''}${isAnswerVideoLeaving ? ' is-leaving' : ''}`}
          style={{ opacity: answerVideoOpacity }}
        >

          <video
            ref={answerVideoRef}
            key={answerVideoUrl}
            src={answerVideoUrl}
            playsInline
            controls={false}
            onEnded={handleAnswerVideoLeave}
            onError={handleAnswerVideoError}
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />

          <div className="pill pill-yellow scene-label">
            ผลของการตัดสินใจ
          </div>

          {selectedChoice && (
            <div className="answer-caption">
              คุณเลือก: {selectedChoice.text}
            </div>
          )}

          <button
            type="button"
            onClick={handleAnswerVideoLeave}
            className="btn btn-ghost skip-btn"
            style={{ padding: '9px 20px', fontSize: '14px' }}
          >
            ข้ามคลิป →
          </button>

        </div>
      )}

    </div>
  );
}
