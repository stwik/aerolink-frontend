import { createContext, useContext, useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('aerolink_token');
    const userData = localStorage.getItem('aerolink_user');
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await axiosInstance.post('/api/auth/login', { email, password });
    localStorage.setItem('aerolink_token', data.token);
    localStorage.setItem('aerolink_user', JSON.stringify({
      fullName: data.fullName,
      email: data.email,
      role: data.role,
    }));
    setUser({ fullName: data.fullName, email: data.email, role: data.role });
    return data;
  };

  const register = async (formData) => {
    const { data } = await axiosInstance.post('/api/auth/register', formData);
    localStorage.setItem('aerolink_token', data.token);
    localStorage.setItem('aerolink_user', JSON.stringify({
      fullName: data.fullName,
      email: data.email,
      role: data.role,
    }));
    setUser({ fullName: data.fullName, email: data.email, role: data.role });
    return data;
  };

  const logout = () => {
    localStorage.removeItem('aerolink_token');
    localStorage.removeItem('aerolink_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);