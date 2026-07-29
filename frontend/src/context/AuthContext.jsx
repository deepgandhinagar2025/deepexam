import { createContext, useContext, useState } from 'react';
import api from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('deepexam_user') || 'null'));
  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('deepexam_token', data.token); localStorage.setItem('deepexam_user', JSON.stringify(data.user)); setUser(data.user); return data.user;
  }
  function logout() { localStorage.removeItem('deepexam_token'); localStorage.removeItem('deepexam_user'); setUser(null); }
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
