import React, { useState, useEffect, useCallback, useRef } from 'react';
import io from 'socket.io-client';
import { islandScenarios } from './data/scenarios';
import { getResultVideo, getFallbackVideo } from './data/resultVideos';
import { calculateDetailedMBTI } from './utils/mbtiCalculator';
import Home from './pages/Home';
import Lobby from './pages/Lobby';
import Intro from './pages/Intro';
import GameRoom from './pages/GameRoom';
import Result from './pages/Result';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import SoundControl from './components/SoundControl';
import { authApi, resultApi, getToken, clearToken } from './api';
import { playWithSound, releaseSoundUnlock } from './utils/videoSound';

const SOCKET_URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:5000`;
// เวลาเลือกคำตอบต่อข้อ (วินาที)
const ANSWER_TIME_LIMIT = 10;
const ANSWER_TIMEOUT_NOTICE =
  'หมดเวลาตอบคำถาม! คุณมีเวลาเลือกคำตอบเพียง 10 วินาทีต่อข้อ — กลับมาที่หน้าแรกแล้ว กรุณาเริ่มต้นการผจญภัยใหม่อีกครั้ง';
const socket = io(SOCKET_URL, {
  autoConnect: true,
  transports: ['websocket', 'polling']
});





export default function App() {
  const [gameState, setGameState] = useState('HOME');
  const [homeStep, setHomeStep] = useState(0);
  const [playerName, setPlayerName] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [isVideoEnded, setIsVideoEnded] = useState(false);
  // วิดีโอเหตุการณ์เล่นจบแล้ว (ยังไม่เข้าหน้าตอบ — รอผู้เล่นเลือก "ไปตอบเลย" หรือ "ดูใหม่")
  const [isScenarioEnded, setIsScenarioEnded] = useState(false);
  const [detailedStats, setDetailedStats] = useState(null);

  // ตัวจับเวลาเลือกคำตอบ (10 วินาทีต่อข้อ)
  const [answerTimeLeft, setAnswerTimeLeft] = useState(ANSWER_TIME_LIMIT);
  // ข้อความแจ้งเตือนบนหน้าแรก (เช่น หมดเวลาตอบคำถาม)
  const [homeNotice, setHomeNotice] = useState('');

  // ระบบบัญชีผู้ใช้
  const [user, setUser] = useState(null);
  const [isAuthChecking, setIsAuthChecking] = useState(() => Boolean(getToken()));
  const resultSavedRef = useRef(false);

  // วิดีโอผลลัพธ์หลังตอบคำถาม (แตกต่างกันตามตัวเลือกที่เลือก)
  const [answerVideoUrl, setAnswerVideoUrl] = useState(null);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [isAnswerVideoFallback, setIsAnswerVideoFallback] = useState(false);
  // เก็บข้อถัดไปที่เซิร์ฟเวอร์แจ้งมา รอให้วิดีโอผลลัพธ์เล่นจบก่อนค่อยไปข้อถัดไป
  const pendingNextIndexRef = useRef(null);
  const answerVideoPlayingRef = useRef(false);

  // ระบบห้อง Multiplayer
  const [roomCode, setRoomCode] = useState('');
  const [joinInput, setJoinInput] = useState('');
  const [players, setPlayers] = useState([]);
  const [isHost, setIsHost] = useState(false);
  const [showJoinBox, setShowJoinBox] = useState(false);
  const [roomResults, setRoomResults] = useState([]);

  // สถานะรอตอบครบทุกคน
  const [isWaitingForOthers, setIsWaitingForOthers] = useState(false);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [totalPlayersInRoom, setTotalPlayersInRoom] = useState(0);

  // แอนิเมชันการซูม
  const [isHomeZoomingIn, setIsHomeZoomingIn] = useState(false);
  const [isIntroZoomingOut, setIsIntroZoomingOut] = useState(false);
  const [isIntroZoomingIn, setIsIntroZoomingIn] = useState(false);
  const [isQuestionZoomingOut, setIsQuestionZoomingOut] = useState(false);

  const introVideoRef = useRef(null);
  const scenarioVideoRef = useRef(null);
  // เรียกฟังก์ชันเมื่อหมดเวลาตอบคำถาม (อัปเดตทุกรอบ render ให้ใช้ค่าล่าสุดเสมอ)
  const timeoutHandlerRef = useRef(null);

  // ไปยังข้อถัดไปเมื่อวิดีโอผลลัพธ์เล่นจบแล้ว (และเซิร์ฟเวอร์อนุญาตให้ไปต่อแล้ว)
  const advanceToScenario = useCallback((nextIndex) => {
    pendingNextIndexRef.current = null;
    setSelectedChoice(null);
    setIsAnswerVideoFallback(false);
    setIsWaitingForOthers(false);

    if (nextIndex < islandScenarios.length) {
      setCurrentIndex(nextIndex);
      setIsVideoEnded(false);
      setIsScenarioEnded(false);
    } else {
      setGameState('FINISHED');
    }
  }, []);

  useEffect(() => {
    document.title = 'THE ISLAND WITHIN';

    const fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Mali:wght@400;500;600;700&display=swap';
    document.head.appendChild(fontLink);

    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.overflow = 'hidden';
    document.body.style.backgroundColor = '#c3f4ff';
    document.body.style.fontFamily = "'Mali', 'Kanit', sans-serif";

    const rootEl = document.getElementById('root');
    if (rootEl) {
      rootEl.style.width = '100vw';
      rootEl.style.height = '100vh';
      rootEl.style.margin = '0';
      rootEl.style.padding = '0';
      rootEl.style.maxWidth = '100%';
    }

    return () => {
      if (document.head.contains(fontLink)) {
        document.head.removeChild(fontLink);
      }
    };
  }, []);

  // ตรวจสอบสถานะการเข้าสู่ระบบเมื่อเปิดแอป
  useEffect(() => {
    let active = true;
    const token = getToken();

    if (!token) {
      return () => { active = false; };
    }

    (async () => {
      try {
        const data = await authApi.me();
        if (active) {
          setUser(data.user);
          setPlayerName(data.user.displayName || data.user.username);
        }
      } catch {
        clearToken();
        if (active) setUser(null);
      } finally {
        if (active) setIsAuthChecking(false);
      }
    })();

    return () => { active = false; };
  }, []);

  // ระบบ Socket.io
  useEffect(() => {
    socket.on('room_created', ({ roomCode, players }) => {
      setRoomCode(roomCode);
      setPlayers(players);
      setIsHost(true);
      setGameState('LOBBY');
    });

    socket.on('room_joined', ({ roomCode, players }) => {
      setRoomCode(roomCode);
      setPlayers(players);
      setIsHost(false);
      setGameState('LOBBY');
    });

    socket.on('player_update', ({ players }) => {
      setPlayers(players);
    });

    socket.on('game_started', () => {
      setIsHomeZoomingIn(true);
      setTimeout(() => {
        setCurrentIndex(0);
        setAnswers([]);
        setIsVideoEnded(false);
        setIsScenarioEnded(false);
        setIsWaitingForOthers(false);
        setAnswerVideoUrl(null);
        setSelectedChoice(null);
        setIsAnswerVideoFallback(false);
        pendingNextIndexRef.current = null;
        answerVideoPlayingRef.current = false;
        resultSavedRef.current = false;
        setIsHomeZoomingIn(false);
        setIsIntroZoomingOut(true);
        setGameState('INTRO');

        setTimeout(() => {
          setIsIntroZoomingOut(false);
        }, 50);
      }, 650);
    });

    socket.on('answer_progress', ({ answeredCount, totalPlayers }) => {
      setAnsweredCount(answeredCount);
      setTotalPlayersInRoom(totalPlayers);
    });

    socket.on('next_scenario', ({ nextIndex }) => {
      // ถ้าวิดีโอผลลัพธ์ยังเล่นไม่จบ ให้รอเล่นจบก่อนแล้วค่อยไปข้อถัดไป
      if (answerVideoPlayingRef.current) {
        pendingNextIndexRef.current = nextIndex;
      } else {
        advanceToScenario(nextIndex);
      }
    });

    socket.on('player_finished_result', ({ results }) => {
      setRoomResults(results);
    });

    socket.on('error_message', (msg) => {
      alert(msg);
    });

    return () => {
      socket.off('room_created');
      socket.off('room_joined');
      socket.off('player_update');
      socket.off('game_started');
      socket.off('answer_progress');
      socket.off('next_scenario');
      socket.off('player_finished_result');
      socket.off('error_message');
    };
  }, [advanceToScenario]);

  useEffect(() => {
    if (gameState === 'INTRO') {
      setIsIntroZoomingIn(false);
    }
  }, [gameState]);

  useEffect(() => {
    const video = scenarioVideoRef.current;
    if (
      gameState === 'PLAYING' &&
      video &&
      !isVideoEnded &&
      !isScenarioEnded &&
      !isWaitingForOthers
    ) {
      video.currentTime = 0;
      playWithSound(video);
    }

    return () => releaseSoundUnlock(video);
  }, [currentIndex, gameState, isVideoEnded, isScenarioEnded, isWaitingForOthers]);

  // นับถอยหลัง 10 วินาทีเฉพาะตอนที่กำลังเลือกคำตอบ
  // (ไม่นับตอนดูวิดีโอเหตุการณ์, เล่นวิดีโอผลลัพธ์ หรือรอผู้เล่นคนอื่น)
  const isAnswering =
    gameState === 'PLAYING' && isVideoEnded && !isWaitingForOthers && !answerVideoUrl;

  useEffect(() => {
    if (!isAnswering) return undefined;

    setAnswerTimeLeft(ANSWER_TIME_LIMIT);
    const startedAt = Date.now();
    const timer = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil(ANSWER_TIME_LIMIT - (Date.now() - startedAt) / 1000)
      );
      setAnswerTimeLeft(remaining);

      if (remaining <= 0) {
        clearInterval(timer);
        timeoutHandlerRef.current?.();
      }
    }, 200);

    return () => clearInterval(timer);
  }, [isAnswering, currentIndex]);

  const handleCreateRoom = () => {
    if (!playerName.trim()) {
      alert('กรุณากรอกชื่อผู้รอดชีวิตก่อนสร้างห้องครับ');
      return;
    }
    setHomeNotice('');
    socket.emit('create_room', { playerName: playerName.trim() });
  };

  const handleJoinRoom = () => {
    if (!playerName.trim()) {
      alert('กรุณากรอกชื่อผู้รอดชีวิตก่อนเข้าห้องครับ');
      return;
    }
    if (!joinInput.trim()) {
      alert('กรุณากรอกรหัสห้อง');
      return;
    }
    setHomeNotice('');
    socket.emit('join_room', { roomCode: joinInput.trim().toUpperCase(), playerName: playerName.trim() });
  };

  const handleHostStartGame = () => {
    socket.emit('start_game', { roomCode });
  };

  const handleFinishIntro = () => {
    if (isIntroZoomingIn) return;
    setIsIntroZoomingIn(true);

    setTimeout(() => {
      setIsVideoEnded(false);
      setIsScenarioEnded(false);
      setIsIntroZoomingIn(false);
      setIsQuestionZoomingOut(true);
      setGameState('PLAYING');

      setTimeout(() => {
        setIsQuestionZoomingOut(false);
      }, 50);
    }, 650);
  };

  const currentScenario = islandScenarios[currentIndex];

  // จบวิดีโอผลลัพธ์ -> รอเพื่อนคนอื่น (โหมดห้อง) หรือไปข้อถัดไป (เล่นคนเดียว)
  const finishAnswerVideo = () => {
    answerVideoPlayingRef.current = false;
    setAnswerVideoUrl(null);

    // ถ้าเซิร์ฟเวอร์แจ้งข้อถัดไปมาแล้ว ให้ไปข้อนั้นต่อทันที
    const pendingNextIndex = pendingNextIndexRef.current;
    if (pendingNextIndex !== null) {
      advanceToScenario(pendingNextIndex);
      return;
    }

    if (roomCode) {
      setIsWaitingForOthers(true);
    } else {
      advanceToScenario(currentIndex + 1);
    }
  };

  // กรณีไฟล์วิดีโอผลลัพธ์ที่กำหนดไว้โหลดไม่ได้ ให้ถอยไปใช้ไฟล์สำรองของมิตินั้น
  const handleAnswerVideoError = () => {
    if (!isAnswerVideoFallback && selectedChoice) {
      setIsAnswerVideoFallback(true);
      const fallback = getFallbackVideo(selectedChoice.dimension);
      if (fallback && fallback !== answerVideoUrl) {
        setAnswerVideoUrl(fallback);
        return;
      }
    }
    finishAnswerVideo();
  };

  const handleSelectChoice = (choice, choiceIndex) => {
    const nextAnswers = [...answers, choice.dimension];
    setAnswers(nextAnswers);
    setSelectedChoice(choice);
    setIsAnswerVideoFallback(false);

    if (nextAnswers.length === islandScenarios.length) {
      const stats = calculateDetailedMBTI(nextAnswers);
      setDetailedStats(stats);

      // บันทึกผลลงประวัติของบัญชีผู้ใช้ (ครั้งเดียวต่อการเล่นหนึ่งรอบ)
      if (!resultSavedRef.current) {
        resultSavedRef.current = true;
        resultApi.save({
          result: stats.finalType,
          pairs: stats.pairs,
          answers: nextAnswers
        }).catch((error) => {
          console.warn('บันทึกผลลงโปรไฟล์ไม่สำเร็จ:', error.message);
        });
      }

      if (roomCode) {
        socket.emit('submit_mbti', { roomCode, playerName, result: stats.finalType });
      }
    }

    if (roomCode) {
      socket.emit('submit_scenario_choice', {
        roomCode,
        questionIndex: currentIndex
      });
    }

    // แสดงวิดีโอที่แตกต่างกันตามคำตอบที่เลือก ก่อนไปข้อถัดไป
    const resultVideo = getResultVideo(currentScenario.id, choiceIndex, choice);
    if (resultVideo) {
      answerVideoPlayingRef.current = true;
      setAnswerVideoUrl(resultVideo);
    } else {
      finishAnswerVideo();
    }
  };

  // หมดเวลาตอบคำถาม -> กลับหน้าหลักพร้อมแจ้งเตือน (ต้องเริ่มการผจญภัยใหม่)
  const handleAnswerTimeout = () => {
    // ถ้าอยู่ในห้องให้ออกจากห้องก่อน เพื่อนร่วมห้องจะได้ไม่ต้องรอค้าง
    if (roomCode) {
      socket.emit('leave_room', { roomCode });
    }

    setHomeStep(0);
    setRoomCode('');
    setPlayers([]);
    setIsHost(false);
    setIsWaitingForOthers(false);
    setAnsweredCount(0);
    setTotalPlayersInRoom(0);
    setAnswers([]);
    setCurrentIndex(0);
    setDetailedStats(null);
    setRoomResults([]);
    setSelectedChoice(null);
    setAnswerVideoUrl(null);
    setIsAnswerVideoFallback(false);
    setIsVideoEnded(false);
    setIsScenarioEnded(false);
    setIsQuestionZoomingOut(false);
    pendingNextIndexRef.current = null;
    answerVideoPlayingRef.current = false;
    resultSavedRef.current = false;
    setAnswerTimeLeft(ANSWER_TIME_LIMIT);
    setHomeNotice(ANSWER_TIMEOUT_NOTICE);
    setGameState('HOME');
  };

  timeoutHandlerRef.current = handleAnswerTimeout;

  const handleRestart = () => {
    setHomeStep(0);
    setRoomCode('');
    setPlayers([]);
    setIsWaitingForOthers(false);
    setIsVideoEnded(false);
    setIsScenarioEnded(false);
    setHomeNotice('');
    setDetailedStats(null);
    setAnswerVideoUrl(null);
    setSelectedChoice(null);
    setIsAnswerVideoFallback(false);
    pendingNextIndexRef.current = null;
    answerVideoPlayingRef.current = false;
    resultSavedRef.current = false;
    setGameState('HOME');
  };

  const handleAuthSuccess = (authUser) => {
    setUser(authUser);
    setPlayerName(authUser.displayName || authUser.username);
    setAnswers([]);
    setCurrentIndex(0);
    setDetailedStats(null);
    setHomeNotice('');
    resultSavedRef.current = false;
    setGameState('HOME');
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ถ้าเซสชันหมดอายุไปแล้วก็ให้ออกจากระบบฝั่ง client ต่อ
    }

    clearToken();
    setUser(null);
    setPlayerName('');
    setAnswers([]);
    setCurrentIndex(0);
    setRoomCode('');
    setPlayers([]);
    setIsHost(false);
    setIsWaitingForOthers(false);
    setIsVideoEnded(false);
    setIsScenarioEnded(false);
    setDetailedStats(null);
    setRoomResults([]);
    setHomeNotice('');
    setAnswerVideoUrl(null);
    setSelectedChoice(null);
    setIsAnswerVideoFallback(false);
    pendingNextIndexRef.current = null;
    answerVideoPlayingRef.current = false;
    resultSavedRef.current = false;
    setGameState('HOME');
  };

  if (isAuthChecking) {
    return (
      <>
        <div className="screen sky-bg" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--ink)' }}>
          <div style={{ fontWeight: 700, letterSpacing: '0.5px' }}>กำลังตรวจสอบสถานะการเข้าสู่ระบบ...</div>
        </div>
        <SoundControl />
      </>
    );
  }

  if (!user) {
    return (
      <>
        <Auth onAuthSuccess={handleAuthSuccess} />
        <SoundControl />
      </>
    );
  }

  return (
    <div>
      {gameState === 'HOME' && (
        <Home
          homeStep={homeStep}
          setHomeStep={setHomeStep}
          isHomeZoomingIn={isHomeZoomingIn}
          playerName={playerName}
          setPlayerName={setPlayerName}
          showJoinBox={showJoinBox}
          setShowJoinBox={setShowJoinBox}
          joinInput={joinInput}
          setJoinInput={setJoinInput}
          handleCreateRoom={handleCreateRoom}
          handleJoinRoom={handleJoinRoom}
          user={user}
          notice={homeNotice}
          onDismissNotice={() => setHomeNotice('')}
          onOpenProfile={() => setGameState('PROFILE')}
          onLogout={handleLogout}
        />
      )}
      {gameState === 'PROFILE' && (
        <Profile
          user={user}
          onBack={() => setGameState('HOME')}
          onLogout={handleLogout}
        />
      )}
      {gameState === 'LOBBY' && (
        <Lobby
          roomCode={roomCode}
          players={players}
          isHost={isHost}
          handleHostStartGame={handleHostStartGame}
        />
      )}
      {gameState === 'INTRO' && (
        <Intro
          introVideoRef={introVideoRef}
          isIntroZoomingOut={isIntroZoomingOut}
          isIntroZoomingIn={isIntroZoomingIn}
          handleFinishIntro={handleFinishIntro}
        />
      )}
      {gameState === 'PLAYING' && (
        <GameRoom
          currentScenario={currentScenario}
          isVideoEnded={isVideoEnded}
          setIsVideoEnded={setIsVideoEnded}
          isScenarioEnded={isScenarioEnded}
          setIsScenarioEnded={setIsScenarioEnded}
          scenarioVideoRef={scenarioVideoRef}
          currentIndex={currentIndex}
          isQuestionZoomingOut={isQuestionZoomingOut}
          isWaitingForOthers={isWaitingForOthers}
          answeredCount={answeredCount}
          totalPlayersInRoom={totalPlayersInRoom}
          players={players}
          playerName={playerName}
          totalScenarios={islandScenarios.length}
          answerTimeLeft={answerTimeLeft}
          handleSelectChoice={handleSelectChoice}
          answerVideoUrl={answerVideoUrl}
          selectedChoice={selectedChoice}
          handleAnswerVideoEnded={finishAnswerVideo}
          handleAnswerVideoError={handleAnswerVideoError}
        />
      )}
      {gameState === 'FINISHED' && (
        <Result
          detailedStats={detailedStats}
          playerName={playerName}
          roomResults={roomResults}
          handleRestart={handleRestart}
          onOpenProfile={() => setGameState('PROFILE')}
        />
      )}

      {/* ปุ่มลำโพงกลาง: ใช้ได้ทุกหน้า */}
      <SoundControl />
    </div>
  );
}