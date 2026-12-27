import { useState } from 'react';
import { Fingerprint } from 'lucide-react';
import { signIn } from '../services/api';

const FIELD = 'w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary/50';

export default function Login({ onSignIn }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn(username, password);
      onSignIn();
    } catch (err) {
      setError(err instanceof TypeError ? 'Cannot reach the backend. Check that it is running.' : err.message);
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-background text-textMain p-6">
      <form onSubmit={submit} className="glass-panel w-full max-w-sm p-8 rounded-3xl space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <Fingerprint className="text-primary" />
          <h1 className="text-xl font-bold">CargoMind AI</h1>
        </div>
        <input required autoComplete="username" aria-label="Username" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} className={FIELD} />
        <input required type="password" autoComplete="current-password" aria-label="Password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className={FIELD} />
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button type="submit" disabled={busy} className="w-full py-3 rounded-xl bg-primary text-white font-bold text-sm disabled:opacity-40">
          {busy ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </main>
  );
}
