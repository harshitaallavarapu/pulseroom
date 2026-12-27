import { create } from 'zustand';
import { api } from '../services/api.js';

export const useRoomStore = create((set) => ({
  // ---------- State ----------
  rooms: [],
  status: 'idle', // 'idle' | 'loading' | 'ready' | 'error'
  error: '',

  // ---------- Actions ----------

  // GET /api/rooms — load this host's rooms
  fetchRooms: async () => {
    set({ status: 'loading', error: '' });
    try {
      const { data } = await api.get('/rooms');
      set({ rooms: data.rooms, status: 'ready' });
    } catch (err) {
      set({ status: 'error', error: err.message });
    }
  },

  // POST /api/rooms — create, then put the new room at the TOP of the list
  createRoom: async (title) => {
    const { data } = await api.post('/rooms', { title });
    set((state) => ({ rooms: [data.room, ...state.rooms] }));
    return data.room;
  },

  // PATCH /api/rooms/:id/end — replace that one room with its updated version
  endRoom: async (id) => {
    const { data } = await api.patch(`/rooms/${id}/end`);
    set((state) => ({
      rooms: state.rooms.map((room) => (room._id === id ? data.room : room)),
    }));
  },

  // DELETE /api/rooms/:id — remove it from the list
  deleteRoom: async (id) => {
    await api.delete(`/rooms/${id}`);
    set((state) => ({
      rooms: state.rooms.filter((room) => room._id !== id),
    }));
  },
}));