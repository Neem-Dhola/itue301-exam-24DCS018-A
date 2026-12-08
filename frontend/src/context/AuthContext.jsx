import { createContext, useContext, useState } from 'react';
const AuthContext = createContext(null);
const EMPTY = { customer: null, token: null, role: null };

export function AuthProvider({ children }) {
  // sessionStorage keeps the login across a page refresh
  const [auth, setAuth] = useState(() => JSON.parse(sessionStorage.getItem('auth')) || EMPTY);
  const login = ({ customer, token, role }) => {
    sessionStorage.setItem('auth', JSON.stringify({ customer, token, role }));
    setAuth({ customer, token, role });
  };
  const logout = () => {
    sessionStorage.removeItem('auth');
    setAuth(EMPTY);
  };
  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
