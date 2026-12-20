const { rooms } = require('../store/roomStore');
const { generateRoomCode } = require('../utils/generateCode');

module.exports = (io, socket) => {
  // 1. สร้างห้อง
  socket.on('create_room', ({ playerName }) => {
    const roomCode = generateRoomCode();
    rooms[roomCode] = {
      hostId: socket.id,
      players: [{ id: socket.id, name: playerName, isHost: true }],
      questionAnswers: {},
      results: []
    };
    socket.join(roomCode);
    socket.emit('room_created', { roomCode, players: rooms[roomCode].players });
  });

  // 2. เข้าร่วมห้อง
  socket.on('join_room', ({ roomCode, playerName }) => {
    const room = rooms[roomCode];
    if (!room) {
      socket.emit('error_message', 'ไม่พบรหัสห้องนี้ในระบบ');
      return;
    }
    if (room.players.length >= 4) {
      socket.emit('error_message', 'ห้องนี้เต็มแล้ว (จำกัดสูงสุด 4 คน)');
      return;
    }

    room.players.push({ id: socket.id, name: playerName, isHost: false });
    socket.join(roomCode);

    socket.emit('room_joined', { roomCode, players: room.players });
    io.to(roomCode).emit('player_update', { players: room.players });
  });

  // 3. ออกจากห้องเอง (เช่น หมดเวลาตอบคำถามแล้วกลับหน้าแรก)
  socket.on('leave_room', ({ roomCode } = {}) => {
    const room = rooms[roomCode];
    if (!room) return;

    const index = room.players.findIndex((p) => p.id === socket.id);
    if (index === -1) return;

    room.players.splice(index, 1);
    for (const qIdx in room.questionAnswers) {
      room.questionAnswers[qIdx].delete(socket.id);
    }
    socket.leave(roomCode);

    if (room.players.length === 0) {
      delete rooms[roomCode];
      return;
    }

    if (room.hostId === socket.id) {
      room.hostId = room.players[0].id;
      room.players[0].isHost = true;
    }
    io.to(roomCode).emit('player_update', { players: room.players });
  });

  // 4. ออกจากห้อง (Disconnect)
  socket.on('disconnect', () => {
    for (const code in rooms) {
      const room = rooms[code];
      const index = room.players.findIndex((p) => p.id === socket.id);
      if (index !== -1) {
        room.players.splice(index, 1);
        for (const qIdx in room.questionAnswers) {
          room.questionAnswers[qIdx].delete(socket.id);
        }

        if (room.players.length === 0) {
          delete rooms[code];
        } else {
          if (room.hostId === socket.id) {
            room.hostId = room.players[0].id;
            room.players[0].isHost = true;
          }
          io.to(code).emit('player_update', { players: room.players });
        }
        break;
      }
    }
  });
};