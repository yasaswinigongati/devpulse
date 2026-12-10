import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { toApiError } from '../models/api-error';

/**
 * Turns every failed HTTP call into a friendly ApiError in one place,
 * so no component needs its own HttpErrorResponse handling.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(catchError((error: unknown) => throwError(() => toApiError(error))));
