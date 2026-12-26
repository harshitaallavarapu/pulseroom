import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuthStore } from '../store/authStore.js';
import TextField from '../components/TextField.jsx';

export default function RegisterPage() {
  const register = useAuthStore((state) => state.register);
  const navigate = useNavigate();

  // Form values, error message, and "is it sending right now?"
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // One handler for all inputs: uses each input's `name` to know which field changed
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the browser from reloading the page
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard'); // success → go to the host dashboard
    } catch (err) {
      setError(err.message); // e.g. "Email is already registered"
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="text-2xl font-bold">
            Pulse<span className="text-violet-400">Room</span>
          </Link>
          <h1 className="text-xl font-semibold">Create your host account</h1>
          <p className="text-sm text-slate-400">Run live Q&amp;A and polls for your audience</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6"
        >
          <TextField
            label="Name" id="name" name="name" autoComplete="name" required
            value={form.name} onChange={handleChange}
          />
          <TextField
            label="Email" id="email" name="email" type="email" autoComplete="email" required
            value={form.email} onChange={handleChange}
          />
          <TextField
            label="Password" id="password" name="password" type="password"
            autoComplete="new-password" minLength={8} required placeholder="At least 8 characters"
            value={form.password} onChange={handleChange}
          />

          {error && (
            <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-violet-600 py-2.5 font-medium hover:bg-violet-500
                       disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-violet-400 hover:underline">Log in</Link>
        </p>
      </div>
    </main>
  );
}