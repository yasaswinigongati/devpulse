import { HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { isApiError, toApiError } from './api-error';

describe('toApiError', () => {
  it('maps status 0 to a network error', () => {
    expect(toApiError(new HttpErrorResponse({ status: 0 })).kind).toBe('network');
  });

  it('maps 404 to not-found', () => {
    const error = toApiError(new HttpErrorResponse({ status: 404 }));
    expect(error.kind).toBe('not-found');
    expect(error.status).toBe(404);
  });

  it('detects the GitHub rate limit from response headers', () => {
    const error = toApiError(
      new HttpErrorResponse({
        status: 403,
        headers: new HttpHeaders({
          'x-ratelimit-remaining': '0',
          'x-ratelimit-reset': '1800000000',
        }),
      }),
    );

    expect(error.kind).toBe('rate-limit');
    expect(error.resetAt?.getTime()).toBe(1_800_000_000 * 1000);
  });

  it('does not mistake an ordinary 403 for a rate limit', () => {
    expect(toApiError(new HttpErrorResponse({ status: 403 })).kind).toBe('unknown');
  });

  it('maps other HTTP failures to unknown and keeps the status', () => {
    const error = toApiError(new HttpErrorResponse({ status: 500 }));
    expect(error.kind).toBe('unknown');
    expect(error.status).toBe(500);
  });

  it('handles errors that are not HTTP errors', () => {
    expect(toApiError(new Error('boom')).kind).toBe('unknown');
  });

  it('is idempotent', () => {
    const once = toApiError(new HttpErrorResponse({ status: 404 }));
    expect(isApiError(once)).toBe(true);
    expect(toApiError(once)).toBe(once);
  });
});
