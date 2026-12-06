import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('civicai_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(localStorage.getItem('civicai_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.user);
          localStorage.setItem('civicai_user', JSON.stringify(res.data.user));
        } catch (err) {
          console.error('[CivicAI] Token expired or invalid, logging out.');
          logout();
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: receivedToken, user: receivedUser } = res.data;
    localStorage.setItem('civicai_token', receivedToken);
    localStorage.setItem('civicai_user', JSON.stringify(receivedUser));
    setToken(receivedToken);
    setUser(receivedUser);
    return receivedUser;
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    const { token: receivedToken, user: receivedUser } = res.data;
    localStorage.setItem('civicai_token', receivedToken);
    localStorage.setItem('civicai_user', JSON.stringify(receivedUser));
    setToken(receivedToken);
    setUser(receivedUser);
    return receivedUser;
  };

  const quickLogin = async (role) => {
    const credentials = {
      citizen: { email: 'citizen@civicai.org', password: 'Civic@123' },
      officer: { email: 'officer@civicai.org', password: 'Civic@123' },
      admin: { email: 'admin@civicai.org', password: 'Civic@123' },
    };

    const target = credentials[role] || credentials.citizen;
    return await login(target.email, target.password);
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('civicai_user', JSON.stringify(updatedUser));
  };

  const logout = () => {
    localStorage.removeItem('civicai_token');
    localStorage.removeItem('civicai_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, quickLogin, updateUserState, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
