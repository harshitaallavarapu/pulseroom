import { Server } from 'socket.io';
import { env } from '../config/env.js';

// Count how many sockets are currently in a room
const countInRoom = (io, room) => io.sockets.adapter.rooms.get(room)?.size ?? 0;

export const initSocket = (httpServer) => {
  // Attach Socket.io to the SAME server Express uses
  const io = new Server(httpServer, {
    cors: { origin: env.CLIENT_URL, credentials: true },
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Connected: ${socket.id}`);

    // Audience member asks to join a room by its code, e.g. "XK42"
    socket.on('room:join', (roomCode, ack) => {
      const reply = typeof ack === 'function' ? ack : () => {};

      // Never trust input from the client — validate it
      if (typeof roomCode !== 'string' || !/^[A-Z0-9]{4,8}$/.test(roomCode)) {
        return reply({ ok: false, message: 'Invalid room code' });
      }

      const room = `room:${roomCode}`;
      socket.join(room);

      const participants = countInRoom(io, room);

      // Tell EVERYONE in this room the new head-count
      io.to(room).emit('room:presence', { roomCode, participants });

      // Confirm to the person who joined
      reply({ ok: true, roomCode, participants });
    });

    // Just before leaving, update the head-count for the rooms this socket was in
    socket.on('disconnecting', () => {
      for (const room of socket.rooms) {
        if (room.startsWith('room:')) {
          socket.to(room).emit('room:presence', {
            roomCode: room.slice(5),
            participants: countInRoom(io, room) - 1,
          });
        }
      }
    });

    socket.on('disconnect', (reason) => {
      console.log(`❌ Disconnected: ${socket.id} (${reason})`);
    });
  });

  return io;
};