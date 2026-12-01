import { Routes } from '@angular/router';
import { requireSession } from './auth/services/auth.guard';

export const routes: Routes = [
  {
    path: 'admin',
    canActivate: [requireSession],
    canActivateChild: [requireSession],
    loadChildren: () => import('./admin/admin.module').then((m) => m.AdminModule)
  },
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.module').then((m) => m.AuthModule)
  },
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full'
  }
];
