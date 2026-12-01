import { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { clearSession, getSession, saveSession } from '../lib/session-storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [storageError, setStorageError] = useState(null);

  const loadSession = useCallback(async () => {
    setIsLoading(true);
    setStorageError(null);

    try {
      setSession(await getSession());
    } catch (error) {
      console.error('Não foi possível carregar a sessão salva.', error);
      setStorageError(
        error instanceof Error ? error.message : 'O armazenamento seguro está indisponível.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const signIn = useCallback(async (token) => {
    await saveSession(token);
    setStorageError(null);
    setSession(token);
  }, []);

  const signOut = useCallback(async () => {
    await clearSession();
    setSession(null);
  }, []);

  const value = {
    session,
    isLoading,
    storageError,
    signIn,
    signOut,
    retryLoading: () => void loadSession(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  }

  return context;
}
