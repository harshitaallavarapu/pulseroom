import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { getRoomByCode } from '../services/room.service.js';

// Count how many sockets are currently in a room
const countInRoom = (io, channel) => io.sockets.adapter.rooms.get(channel)?.size ?? 0;

export const initSocket = (httpServer) => {
  // Attach Socket.io to the SAME server Express uses
  const io = new Server(httpServer, {
    cors: { origin: env.CLIENT_URL, credentials: true },
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Connected: ${socket.id}`);

    // Audience member asks to join a room by its code, e.g. "X4TXXB"
    socket.on('room:join', async (rawCode, ack) => {
      const reply = typeof ack === 'function' ? ack : () => {};

      try {
        // Same service as GET /api/join/:code — tidies, validates, checks MongoDB
        const room = await getRoomByCode(rawCode);

        if (room.status !== 'live') {
          return reply({ ok: false, message: 'This session has ended' });
        }

        const channel = `room:${room.code}`;
        socket.join(channel);

        const participants = countInRoom(io, channel);

        // Tell EVERYONE in this room the new head-count
        io.to(channel).emit('room:presence', { roomCode: room.code, participants });

        // Confirm to the person who joined (with the room's public info)
        reply({ ok: true, room, participants });
      } catch (err) {
        // ApiErrors (like 404) have a safe message; anything else stays generic
        reply({ ok: false, message: err.statusCode ? err.message : 'Could not join the room' });
      }
    });

    // Just before leaving, update the head-count for the rooms this socket was in
    socket.on('disconnecting', () => {
      for (const channel of socket.rooms) {
        if (channel.startsWith('room:')) {
          socket.to(channel).emit('room:presence', {
            roomCode: channel.slice(5),
            participants: countInRoom(io, channel) - 1,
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