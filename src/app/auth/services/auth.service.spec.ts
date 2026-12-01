import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(AuthService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    sessionStorage.removeItem('access_token');
    localStorage.removeItem('access_token');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('keeps a remembered session in local storage and replaces it for a tab session', () => {
    const claims = btoa(JSON.stringify({ jti: 'test-session', exp: Math.floor(Date.now() / 1000) + 60 }));
    const token = `header.${claims}.signature`;
    service.setToken(token, true);
    expect(localStorage.getItem('access_token')).toBe(token);
    expect(service.getToken()).toBe(token);
    service.setToken(token, false);
    expect(localStorage.getItem('access_token')).toBeNull();
    expect(sessionStorage.getItem('access_token')).toBe(token);
  });

  it('clears expired or malformed sessions', () => {
    const claims = btoa(JSON.stringify({ jti: 'test-session', exp: Math.floor(Date.now() / 1000) - 60 }));
    sessionStorage.setItem('access_token', `header.${claims}.signature`);
    localStorage.setItem('access_token', 'malformed');
    expect(service.getToken()).toBeNull();
    expect(sessionStorage.getItem('access_token')).toBeNull();
    expect(localStorage.getItem('access_token')).toBeNull();
  });

  it('uses the active bearer token to request revocation', () => {
    service.logout('test-token').subscribe();
    const req = httpTestingController.expectOne(`${environment.apiUrl}/auth/logout`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('should send a login POST request', () => {
    const mockCredentials = { email: 'admin@mail.com', password: 'password123' };
    const mockResponse = { access_token: 'mock-jwt-token' };

    service.login(mockCredentials).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpTestingController.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(mockCredentials);
    req.flush(mockResponse);
  });
});
