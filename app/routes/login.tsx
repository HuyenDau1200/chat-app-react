import { useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../lib/api';
import { auth } from '../lib/auth';

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
      setError('3–20 chars: letters, numbers, underscore');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const session = await api.login(username);
      auth.save(session);
      navigate('/chat');
    } catch {
      setError('Login failed. Is the server running?');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <form onSubmit={onSubmit} className="w-80 rounded-xl bg-white p-6 shadow">
        <h1 className="mb-4 text-xl font-semibold">Join the chat</h1>
        <input
          className="mb-2 w-full rounded border px-3 py-2"
          placeholder="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoFocus
        />
        {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded bg-blue-600 py-2 text-white disabled:opacity-50"
        >
          {busy ? 'Joining…' : 'Enter chat'}
        </button>
      </form>
    </div>
  );
}
