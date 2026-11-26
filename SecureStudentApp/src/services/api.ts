import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_URL } from '../config';
import { getAccessToken, getRefreshToken, saveAccessToken, clearTokens } from './tokenStorage';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Le contexte d'authentification s'enregistre ici pour être prévenu quand la session est perdue
let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (handler: (() => void) | null) => {
  onUnauthorized = handler;
};

// ---- Intercepteur de requête : ajoute "Authorization: Bearer <token>" ----
api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---- Refresh token ----
// Renvoie le nouvel access token, ou null si le refresh token est refusé (session terminée).
// Lance une erreur si le serveur est injoignable (on ne déconnecte pas pour une simple coupure réseau).
const refreshAccessToken = async (): Promise<string | null> => {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return null;
  try {
    // axios "brut" (pas `api`) pour ne pas repasser dans les intercepteurs
    const response = await axios.post(`${API_URL}/auth/refresh`, { refreshToken }, { timeout: 10000 });
    const newToken: string = response.data.token;
    await saveAccessToken(newToken);
    return newToken;
  } catch (e) {
    if (axios.isAxiosError(e) && e.response) return null; // refus explicite du serveur
    throw e; // problème réseau
  }
};

// Évite de lancer plusieurs refresh en parallèle si plusieurs requêtes échouent en même temps
let refreshPromise: Promise<string | null> | null = null;

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

// ---- Intercepteur de réponse : gère les 401 ----
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const isAuthRoute =
      original?.url?.startsWith('/auth/login') || original?.url?.startsWith('/auth/refresh');

    if (error.response?.status === 401 && original && !original._retry && !isAuthRoute) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken().finally(() => {
            refreshPromise = null;
          });
        }
        const newToken = await refreshPromise;
        if (newToken) {
          original.headers.Authorization = `Bearer ${newToken}`;
          return api(original); // on rejoue la requête avec le nouveau token
        }
        // Refresh refusé : la session est terminée
        await clearTokens();
        onUnauthorized?.();
      } catch {
        // Réseau coupé pendant le refresh : on laisse l'erreur d'origine remonter
      }
    }
    return Promise.reject(error);
  }
);

export default api;
