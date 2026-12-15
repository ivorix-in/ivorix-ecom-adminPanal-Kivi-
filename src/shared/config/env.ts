/** Typed access to Vite env vars (see .env.example). */
export const env = {
  apiUrl: import.meta.env.VITE_API_URL,
} as const;
