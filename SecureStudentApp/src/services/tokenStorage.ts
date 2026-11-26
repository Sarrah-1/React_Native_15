import * as SecureStore from 'expo-secure-store';

// Keychain (iOS) / Keystore (Android) : stockage chiffré
const ACCESS_KEY = 'jwt_token';
const REFRESH_KEY = 'refresh_token';

export const getAccessToken = () => SecureStore.getItemAsync(ACCESS_KEY);
export const getRefreshToken = () => SecureStore.getItemAsync(REFRESH_KEY);

export const saveAccessToken = (token: string) => SecureStore.setItemAsync(ACCESS_KEY, token);

export const saveTokens = async (accessToken: string, refreshToken: string) => {
  await SecureStore.setItemAsync(ACCESS_KEY, accessToken);
  await SecureStore.setItemAsync(REFRESH_KEY, refreshToken);
};

export const clearTokens = async () => {
  await SecureStore.deleteItemAsync(ACCESS_KEY);
  await SecureStore.deleteItemAsync(REFRESH_KEY);
};
