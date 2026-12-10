import { Observable, catchError, map, of, startWith } from 'rxjs';
import { ApiError, toApiError } from './api-error';

/**
 * One value that describes a request's whole lifecycle, so templates can
 * simply switch on `status` instead of juggling loading/error/data flags.
 */
export type LoadState<T> =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly error: ApiError }
  | { readonly status: 'success'; readonly data: T };

export const LOADING: LoadState<never> = { status: 'loading' };

/** Wraps an observable so it emits loading -> success | error and never throws. */
export function loadState<T>(source$: Observable<T>): Observable<LoadState<T>> {
  return source$.pipe(
    map((data): LoadState<T> => ({ status: 'success', data })),
    catchError((error: unknown) =>
      of<LoadState<T>>({ status: 'error', error: toApiError(error) }),
    ),
    startWith<LoadState<T>>(LOADING),
  );
}
