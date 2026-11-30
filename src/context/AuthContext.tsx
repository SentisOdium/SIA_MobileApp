import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '../types/auth';
import { loginUser, checkHealth, setApiBaseUrl, DEFAULT_SERVER_URL } from '../services/api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  serverUrl: string;
  isOnline: boolean | null;
  login: (username: string, password: string) => Promise<User>;
  logout: () => void;
  updateServerUrl: (newUrl: string) => Promise<boolean>;
  checkServerStatus: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [serverUrl, setServerUrlState] = useState<string>(DEFAULT_SERVER_URL);
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  const checkServerStatus = useCallback(
    async (overrideUrl?: string): Promise<boolean> => {
      try {
        const res = await checkHealth(overrideUrl || serverUrl);
        const online = res.status === 'ok' && res.db === 'connected';
        setIsOnline(online);
        return online;
      } catch {
        setIsOnline(false);
        return false;
      }
    },
    [serverUrl]
  );

  const updateServerUrl = async (newUrl: string): Promise<boolean> => {
    const formatted = newUrl.trim().replace(/\/+$/, '');
    setApiBaseUrl(formatted);
    setServerUrlState(formatted);
    return await checkServerStatus(formatted);
  };

  useEffect(() => {
    setApiBaseUrl(serverUrl);
    let isMounted = true;
    checkHealth(serverUrl)
      .then((res) => {
        if (isMounted) {
          setIsOnline(res.status === 'ok' && res.db === 'connected');
        }
      })
      .catch(() => {
        if (isMounted) {
          setIsOnline(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [serverUrl]);

  const login = async (username: string, password: string): Promise<User> => {
    setIsLoading(true);
    try {
      const userData = await loginUser(username, password);
      setUser(userData);
      setIsOnline(true);
      return userData;
    } catch (err) {
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        serverUrl,
        isOnline,
        login,
        logout,
        updateServerUrl,
        checkServerStatus,
      }}
    >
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
