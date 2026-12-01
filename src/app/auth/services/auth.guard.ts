import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const requireSession: CanActivateFn = () =>
  Boolean(inject(AuthService).getToken()) || inject(Router).createUrlTree(['/auth/login']);

export const skipLoginWithSession: CanActivateFn = () =>
  !inject(AuthService).getToken() || inject(Router).createUrlTree(['/admin']);
