/** Typed access to Vite env vars (see .env.example). */
export const env = {
  // Falls back to the local backend so `pnpm dev` works without a .env file.
  apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1',
} as const;
