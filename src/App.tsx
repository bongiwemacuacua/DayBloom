import React from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import { useLocalStorage } from './hooks/useLocalStorage';

export default function App() {
  const [username, setUsername] = useLocalStorage<string | null>('daybloom_user', null);

  if (!username) {
    return <Login onLogin={setUsername} />;
  }

  return <Dashboard username={username} onLogout={() => setUsername(null)} />;
}
