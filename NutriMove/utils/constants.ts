const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

export const API_URL = configuredApiUrl?.replace(/\/+$/, '') ?? '';

export const getApiUrl = (path: string): string => {
  if (!API_URL) {
    throw new Error(
      'Backend URL is not configured. Add EXPO_PUBLIC_API_URL to NutriMove/.env, then restart Expo with npx expo start -c.'
    );
  }

  if (!/^https?:\/\//i.test(API_URL)) {
    throw new Error(
      'Backend URL is invalid. EXPO_PUBLIC_API_URL must start with https:// or http://.'
    );
  }

  return `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
};
