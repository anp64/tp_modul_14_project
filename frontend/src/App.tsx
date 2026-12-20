import { useState } from 'react';
import Login from './login';
import Tasks from './tasks';
import type { User } from './lib/api';

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('user');
    return raw ? (JSON.parse(raw) as User) : null;
  });

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  return user ? (
    <Tasks user={user} onLogout={logout} />
  ) : (
    <Login onLogin={setUser} />
  );
}