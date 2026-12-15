import type { components } from './schema';

type ErrorBody = components['schemas']['ErrorResponse'];
export type ApiErrorCode = components['schemas']['ApiErrorCode'];
export type ApiErrorDetail = components['schemas']['ErrorDetail'];

/** Any failed API call, with the backend's error code and per-field details. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode | 'NETWORK';
  readonly details: readonly ApiErrorDetail[];

  constructor(
    status: number,
    code: ApiErrorCode | 'NETWORK',
    message: string,
    details: readonly ApiErrorDetail[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function isErrorBody(value: unknown): value is ErrorBody {
  return (
    typeof value === 'object' &&
    value !== null &&
    'error' in value &&
    typeof value.error === 'object' &&
    value.error !== null &&
    'code' in value.error &&
    'message' in value.error
  );
}

/** Maps an openapi-fetch error result to an ApiError. */
export function toApiError(error: unknown, response: Response): ApiError {
  if (isErrorBody(error)) {
    return new ApiError(
      response.status,
      error.error.code,
      error.error.message,
      error.error.details,
    );
  }
  return new ApiError(response.status, 'INTERNAL', response.statusText || 'Unexpected response');
}

/**
 * Unwraps an openapi-fetch result: returns `data` or throws ApiError.
 * Network failures (server down) become ApiError with code NETWORK.
 */
export async function unwrap<T>(
  request: Promise<
    | { data: T; error?: never; response: Response }
    | { data?: never; error: unknown; response: Response }
  >,
): Promise<T> {
  let result;
  try {
    result = await request;
  } catch {
    throw new ApiError(
      0,
      'NETWORK',
      'Cannot reach the server. Check your connection and try again.',
      [],
    );
  }
  if (result.error !== undefined) throw toApiError(result.error, result.response);
  return result.data as T;
}
