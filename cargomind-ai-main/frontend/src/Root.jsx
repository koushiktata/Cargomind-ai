import { useEffect, useState } from 'react';
import App from './App';
import Login from './components/Login';
import { aiService, getToken, signOut } from './services/api';

export default function Root() {
  const [signedIn, setSignedIn] = useState(() => Boolean(getToken()));
  // The role decides what the app shows; the backend enforces it on every request
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const onSignOut = () => { setSignedIn(false); setUser(null); setError(''); };
    window.addEventListener('signed-out', onSignOut);
    return () => window.removeEventListener('signed-out', onSignOut);
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    aiService.getMe().then(setUser).catch(() => setError('Cannot reach the backend. Check that it is running.'));
  }, [signedIn]);

  if (!signedIn) return <Login onSignIn={() => setSignedIn(true)} />;
  if (user) return <App user={user} />;
  return (
    <main className="min-h-screen flex flex-col gap-4 items-center justify-center bg-background text-textMuted">
      <p>{error || 'Loading...'}</p>
      {error && <button onClick={signOut} className="text-primary underline">Sign out</button>}
    </main>
  );
}
