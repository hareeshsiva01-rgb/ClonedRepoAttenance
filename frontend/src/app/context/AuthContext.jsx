import { createContext, useContext, useState, useEffect } from 'react';
import { AuthApi } from '@/lib/api';

const AuthContext = createContext(undefined);

const AUTH_TOKEN_KEY = 'token';
const CURRENT_USER_KEY = 'currentUser';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem(CURRENT_USER_KEY);
    const token = localStorage.getItem(AUTH_TOKEN_KEY);

    if (!token) {
      if (storedUser) {
        // Clear stale user when there is no token
        localStorage.removeItem(CURRENT_USER_KEY);
      }
      setIsLoading(false);
      return;
    }

    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsLoading(false);
    } else {
      AuthApi.me()
        .then((res) => {
          if (res && res.success && res.data) {
            setUser(res.data);
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(res.data));
          }
        })
        .catch(() => {
          localStorage.removeItem(AUTH_TOKEN_KEY);
          localStorage.removeItem(CURRENT_USER_KEY);
          setUser(null);
        })
        .finally(() => setIsLoading(false));
    }
  }, []);

  const login = async (email, password) => {
    const res = await AuthApi.login(email, password);
    const payload = res.data;
    if (payload?.token) {
      localStorage.setItem(AUTH_TOKEN_KEY, payload.token);
    }
    const appUser = {
      id: payload.id,
      name: payload.name,
      email: payload.email,
      role: (payload.role || '').toLowerCase(),
      employeeId: payload.employeeId,
      department: payload.department,
      designation: payload.designation,
      faceRegistered: payload.faceRegistered || false,
    };
    setUser(appUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(appUser));
  };

  const signup = async (name, email, password) => {
    const res = await AuthApi.register(name, email, password);
    const payload = res.data;
    if (payload?.token) {
      localStorage.setItem(AUTH_TOKEN_KEY, payload.token);
    }
    const appUser = {
      id: payload.id,
      name: payload.name,
      email: payload.email,
      role: (payload.role || '').toLowerCase(),
      employeeId: payload.employeeId,
      department: payload.department,
      designation: payload.designation,
      faceRegistered: payload.faceRegistered || false,
    };
    setUser(appUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(appUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
  };

  const refreshUser = async () => {
    const res = await AuthApi.me();
    if (res?.success && res.data) {
      const appUser = {
        id: res.data.id,
        name: res.data.name,
        email: res.data.email,
        role: (res.data.role || '').toLowerCase(),
        employeeId: res.data.employeeId,
        department: res.data.department,
        designation: res.data.designation,
        faceRegistered: res.data.faceRegistered || false,
      };
      setUser(appUser);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(appUser));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signup,
        logout,
        refreshUser,
        isAuthenticated: !!user,
        isAuthLoading: isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

