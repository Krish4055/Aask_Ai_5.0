import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

export function useAuth() {
  const navigate = useNavigate();
  
  const getToken = () => sessionStorage.getItem('token');
  const getUserId = () => sessionStorage.getItem('userId');

  const isAuthenticated = () => {
    return !!getToken();
  };

  const login = (token: string, userId: string) => {
    sessionStorage.setItem('token', token);
    sessionStorage.setItem('userId', userId);
  };

  const logout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('userId');
    navigate('/auth');
  };

  // Automatically check auth status and redirect if needed
  useEffect(() => {
    const token = getToken();
    if (!token && window.location.pathname !== '/auth') {
      navigate('/auth');
    }
  }, [navigate]);

  return {
    isAuthenticated,
    login,
    logout,
    getToken,
    getUserId,
  };
}

// Add types for user authentication
export interface AuthFormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthErrors {
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}