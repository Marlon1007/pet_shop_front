import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

export const sessionExpiryInterceptor: HttpInterceptorFn = (request, next) => {
  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ') || !request.url.startsWith(`${environment.apiUrl}/`)
    || request.url === `${environment.apiUrl}/auth/logout`) {
    return next(request);
  }

  const auth = inject(AuthService);
  const router = inject(Router);
  return next(request).pipe(catchError((error: unknown) => {
    if (error instanceof HttpErrorResponse && error.status === 401) {
      const token = auth.getToken();
      if (!token || authorization === `Bearer ${token}`) {
        auth.clearSession();
        void router.navigate(['/auth/login'], { replaceUrl: true });
      }
    }
    return throwError(() => error);
  }));
};
