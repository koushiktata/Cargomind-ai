import { useEffect, useState } from 'react';
import App from './App';
import Login from './components/Login';
import { getToken } from './services/api';

export default function Root() {
  const [signedIn, setSignedIn] = useState(() => Boolean(getToken()));

  useEffect(() => {
    const onSignOut = () => setSignedIn(false);
    window.addEventListener('signed-out', onSignOut);
    return () => window.removeEventListener('signed-out', onSignOut);
  }, []);

  return signedIn ? <App /> : <Login onSignIn={() => setSignedIn(true)} />;
}
