const { rooms } = require('../store/roomStore');

module.exports = (io, socket) => {
  // 1. เริ่มเกม
  socket.on('start_game', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (room && room.hostId === socket.id) {
      room.questionAnswers = {};
      room.results = [];
      io.to(roomCode).emit('game_started');
    }
  });

  // 2. ผู้เล่นส่งคำตอบ
  socket.on('submit_scenario_choice', ({ roomCode, questionIndex }) => {
    const room = rooms[roomCode];
    if (!room) return;

    if (!room.questionAnswers[questionIndex]) {
      room.questionAnswers[questionIndex] = new Set();
    }
    room.questionAnswers[questionIndex].add(socket.id);

    const answeredCount = room.questionAnswers[questionIndex].size;
    const totalPlayers = room.players.length;

    io.to(roomCode).emit('answer_progress', {
      questionIndex,
      answeredCount,
      totalPlayers
    });

    if (answeredCount >= totalPlayers) {
      delete room.questionAnswers[questionIndex];
      io.to(roomCode).emit('next_scenario', { nextIndex: questionIndex + 1 });
    }
  });

  // 3. ส่งผล MBTI
  socket.on('submit_mbti', ({ roomCode, playerName, result }) => {
    const room = rooms[roomCode];
    if (room) {
      const existing = room.results.find((r) => r.playerName === playerName);
      if (!existing) {
        room.results.push({ playerName, result });
      } else {
        existing.result = result;
      }
      io.to(roomCode).emit('player_finished_result', { results: room.results });
    }
  });
};