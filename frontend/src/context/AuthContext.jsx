import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('sparkwatch_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const storedToken = localStorage.getItem('sparkwatch_token');
      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data && res.data.success) {
            setUser(res.data.data);
            localStorage.setItem('sparkwatch_user', JSON.stringify(res.data.data));
          }
        } catch (err) {
          console.error('Failed to restore user session:', err);
          logout();
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, []);

  const login = async (email, password, loginRole, buildingId) => {
    const payload = { email, password, loginRole };
    if (buildingId) payload.buildingId = buildingId;
    const res = await api.post('/auth/login', payload);
    if (res.data && res.data.success) {
      const { token, ...userData } = res.data.data;
      setToken(token);
      setUser(userData);
      localStorage.setItem('sparkwatch_token', token);
      localStorage.setItem('sparkwatch_user', JSON.stringify(userData));
      return userData;
    } else {
      throw new Error(res.data?.message || 'Login failed');
    }
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    if (res.data && res.data.success) {
      const { token, ...userData } = res.data.data;
      setToken(token);
      setUser(userData);
      localStorage.setItem('sparkwatch_token', token);
      localStorage.setItem('sparkwatch_user', JSON.stringify(userData));
      return userData;
    } else {
      throw new Error(res.data?.message || 'Registration failed');
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('sparkwatch_token');
    localStorage.removeItem('sparkwatch_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!token && !!user,
        isAdmin: user?.role === 'Admin',
        isFacilityManager: user?.role === 'Facility Manager',
        isResident: user?.role === 'Resident',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
