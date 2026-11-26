import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api, { setUnauthorizedHandler } from '../services/api';
import { saveTokens, clearTokens, getAccessToken, getRefreshToken } from '../services/tokenStorage';
import { User } from '../types';

type AuthContextType = {
  isAuthenticated: boolean;
  isLoading: boolean; // true pendant la restauration de la session au démarrage
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isLoading: true,
  user: null,
  login: async () => {},
  logout: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Connexion : on garde les tokens dans SecureStore, jamais le mot de passe
  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await api.post('/auth/login', { email: email.trim(), password });
      const { token, refreshToken, user: loggedUser } = response.data;
      await saveTokens(token, refreshToken);
      setUser(loggedUser);
    } catch {
      throw new Error('Identifiants invalides');
    }
  }, []);

  // Déconnexion : invalide le refresh token côté serveur puis efface tout en local
  const logout = useCallback(async () => {
    try {
      const refreshToken = await getRefreshToken();
      if (refreshToken) await api.post('/auth/logout', { refreshToken });
    } catch {
      // même si le serveur est injoignable, on déconnecte localement
    }
    await clearTokens();
    setUser(null);
  }, []);

  // Si l'intercepteur détecte que la session est définitivement expirée
  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    return () => setUnauthorizedHandler(null);
  }, []);

  // Restauration de la session au démarrage
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const token = await getAccessToken();
        const refresh = await getRefreshToken();
        if (token || refresh) {
          // si l'access token est expiré, l'intercepteur le renouvelle automatiquement
          const response = await api.get('/auth/me');
          setUser(response.data.user);
        }
      } catch {
        // pas de session valide : l'utilisateur verra l'écran de connexion
      } finally {
        setIsLoading(false);
      }
    };
    restoreSession();
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!user, isLoading, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
