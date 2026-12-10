import { HttpErrorResponse } from '@angular/common/http';

export type ApiErrorKind = 'not-found' | 'rate-limit' | 'network' | 'unknown';

/** A friendly, UI-ready error. Components never have to look at raw HTTP errors. */
export interface ApiError {
  readonly kind: ApiErrorKind;
  readonly status: number;
  readonly message: string;
  /** When the GitHub rate limit resets (only for `rate-limit` errors). */
  readonly resetAt?: Date;
}

export function isApiError(value: unknown): value is ApiError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'kind' in value &&
    'status' in value &&
    'message' in value
  );
}

/** Converts anything thrown by HttpClient into an {@link ApiError}. Safe to call twice. */
export function toApiError(error: unknown): ApiError {
  if (isApiError(error)) {
    return error;
  }

  if (!(error instanceof HttpErrorResponse)) {
    return { kind: 'unknown', status: -1, message: 'Something went wrong. Please try again.' };
  }

  if (error.status === 0) {
    return {
      kind: 'network',
      status: 0,
      message: 'Cannot reach GitHub. Check your internet connection and try again.',
    };
  }

  if (error.status === 404) {
    return { kind: 'not-found', status: 404, message: "We couldn't find that on GitHub." };
  }

  const remaining = error.headers.get('x-ratelimit-remaining');
  if (error.status === 429 || (error.status === 403 && remaining === '0')) {
    const resetSeconds = Number(error.headers.get('x-ratelimit-reset'));
    return {
      kind: 'rate-limit',
      status: error.status,
      message:
        'GitHub allows 60 requests per hour without signing in, and that limit has been reached.',
      resetAt: resetSeconds > 0 ? new Date(resetSeconds * 1000) : undefined,
    };
  }

  return {
    kind: 'unknown',
    status: error.status,
    message: `GitHub returned an unexpected error (${error.status}).`,
  };
}
