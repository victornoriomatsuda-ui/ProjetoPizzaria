const baseUrl = process.env.EXPO_PUBLIC_API_URL;

if (!baseUrl) {
  throw new Error("EXPO_PUBLIC_API_URL is not configured");
}

export const API_CONFIG = {
  BASE_URL: baseUrl,
  TIMEOUT: 12000,
};
