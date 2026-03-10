import { createContext, useContext, useMemo, useState } from 'react';
import { authLogin, authRegister } from '../api';

const AUTH_STORAGE_KEY = 'sfwm_auth';

const AuthContext = createContext(null);

const getInitialAuth = () => {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) {
    return { token: null, user: null };
  }

  try {
    const parsed = JSON.parse(raw);
    return {
      token: parsed.token || null,
      user: parsed.user || null
    };
  } catch {
    return { token: null, user: null };
  }
};

const defaultPathByRole = {
  hotel: '/hotel/dashboard',
  ngo: '/ngo/dashboard',
  admin: '/admin/dashboard'
};

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getInitialAuth);

  const persistAuth = (data) => {
    const next = {
      token: data.token,
      user: data.user
    };

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
    setAuth(next);
  };

  const login = async ({ email, password, role }) => {
    const data = await authLogin({ email, password, role });
    persistAuth(data);
    return data;
  };

  const register = async ({ name, email, password, role }) => {
    const data = await authRegister({ name, email, password, role });
    persistAuth(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setAuth({ token: null, user: null });
  };

  const value = useMemo(
    () => ({
      token: auth.token,
      user: auth.user,
      isAuthenticated: Boolean(auth.token && auth.user),
      login,
      register,
      logout,
      getDefaultPath: (role) => defaultPathByRole[role] || '/login/hotel'
    }),
    [auth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
};
