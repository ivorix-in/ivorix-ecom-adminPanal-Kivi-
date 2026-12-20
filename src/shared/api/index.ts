export { api } from './client';
export {
  ApiError,
  applyFieldErrors,
  problemText,
  unwrap,
  type ApiErrorCode,
  type ApiErrorDetail,
} from './errors';
export {
  getAccessToken,
  notifyAdminRefreshed,
  notifyAuthLost,
  onAdminRefreshed,
  onAuthLost,
  setAccessToken,
} from './token';
// One plain typed function per API operation, generated from the OpenAPI spec by `pnpm gen:api`.
export * from './generated';
export type { components, paths } from './schema';
