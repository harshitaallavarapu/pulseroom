import { useState } from 'react';
import { useRoomStore } from '../store/roomStore.js';

export default function CreateRoomForm() {
  const createRoom = useRoomStore((state) => state.createRoom);

  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await createRoom(title);
      setTitle(''); // success → clear the box for the next room
    } catch (err) {
      setError(err.message); // e.g. "Title must be at least 3 characters"
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-5"
    >
      <label htmlFor="room-title" className="block font-semibold">
        Create a room
      </label>

      {/* Stacked on phones, side by side on wider screens */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="room-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Intro to React — Q&A"
          required
          minLength={3}
          maxLength={80}
          className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white
                     placeholder:text-slate-500
                     focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-violet-600 px-5 py-2 font-medium hover:bg-violet-500
                     disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Creating…' : 'Create room'}
        </button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}
    </form>
  );
}