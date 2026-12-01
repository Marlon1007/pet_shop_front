import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface Registration extends LoginCredentials {
  name: string;
}

export interface AuthResponse {
  access_token: string;
}

export interface RegisteredAccount {
  id: number;
  name: string;
  email: string;
}

const TOKEN_KEY = 'access_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly baseUrl = `${environment.apiUrl}/auth`;
  private readonly http = inject(HttpClient);

  setToken(token: string, rememberMe = false): void {
    this.clearSession();
    (rememberMe ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
  }

  getToken(): string | null {
    for (const storage of [sessionStorage, localStorage]) {
      const token = storage.getItem(TOKEN_KEY);
      if (token && this.isValidForNavigation(token)) return token;
      if (token) storage.removeItem(TOKEN_KEY);
    }
    return null;
  }

  clearSession(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, credentials);
  }

  loginWithNest(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.login(credentials);
  }

  register(data: Registration): Observable<RegisteredAccount> {
    return this.http.post<RegisteredAccount>(`${this.baseUrl}/register`, {
      name: data.name, email: data.email, password: data.password
    });
  }

  registerWithNest(data: Registration): Observable<RegisteredAccount> {
    return this.register(data);
  }

  requestPasswordReset(email: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/forgot-password`, { email });
  }

  resetPassword(token: string, password: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/reset-password`, { token, password });
  }

  logout(token: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/logout`, null, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }

  private isValidForNavigation(token: string): boolean {
    const parts = token.split('.');
    if (parts.length !== 3 || !parts.every(Boolean)) return false;

    try {
      const claims = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      return typeof claims?.jti === 'string' && claims.jti.length > 0
        && typeof claims.exp === 'number' && claims.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }
}
