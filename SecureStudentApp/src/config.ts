import Constants from 'expo-constants';

// Si la détection automatique ne marche pas, écrivez ici l'adresse de votre PC,
// par exemple : 'http://192.168.1.20:3000'
const API_URL_OVERRIDE = '';

// Expo connaît l'adresse IP du PC qui sert l'application : on la réutilise pour l'API (port 3000)
const host = Constants.expoConfig?.hostUri?.split(':')[0];

export const API_URL: string =
  API_URL_OVERRIDE || (host ? `http://${host}:3000` : 'http://localhost:3000');
