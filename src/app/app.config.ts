import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { sessionExpiryInterceptor } from './auth/services/session-expiry.interceptor';
import { BrowserModule, provideClientHydration } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withFetch(), withInterceptors([sessionExpiryInterceptor])), provideClientHydration(), importProvidersFrom(BrowserModule), importProvidersFrom(BrowserAnimationsModule)
  ]
};
