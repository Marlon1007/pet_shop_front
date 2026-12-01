import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { ActivatedRoute, convertToParamMap, provideRouter, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { PrimengModule } from '../../../primeng/primeng.module';

import { LoginComponent } from './login.component';
import { AuthService } from '../../services/auth.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let navigateSpy: jasmine.Spy;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    authServiceSpy = jasmine.createSpyObj('AuthService', ['login', 'setToken']);

    await TestBed.configureTestingModule({
      declarations: [LoginComponent],
      imports: [ReactiveFormsModule, PrimengModule, NoopAnimationsModule, RouterLink],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap({}) } } },
        { provide: AuthService, useValue: authServiceSpy }
      ]
    }).compileComponents();

    navigateSpy = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links to the registration and password recovery routes', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('a[href="/auth/register"]')).not.toBeNull();
    expect(element.querySelector('a[href="/auth/forgot-password"]')).not.toBeNull();
  });

  it('should start with an invalid form', () => {
    expect(component.loginForm.valid).toBeFalse();
  });

  it('should validate email and password inputs', () => {
    component.loginForm.controls.email.setValue('invalid-email');
    component.loginForm.controls.password.setValue('secret123');
    expect(component.loginForm.valid).toBeFalse();

    component.loginForm.controls.email.setValue('admin@mail.com');
    expect(component.loginForm.valid).toBeTrue();
  });

  it('should call authService.login when form is valid', () => {
    authServiceSpy.login.and.returnValue(of({ access_token: 'mock-token' }));

    component.loginForm.controls.email.setValue('admin@mail.com');
    component.loginForm.controls.password.setValue('secret123');

    component.login();

    expect(authServiceSpy.login).toHaveBeenCalledWith({
      email: 'admin@mail.com',
      password: 'secret123'
    });
  });
  it('stores the returned access token and opens the admin area', () => {
    authServiceSpy.login.and.returnValue(of({ access_token: 'mock-token' }));
    component.loginForm.patchValue({ email: 'admin@mail.com', password: 'secret123' });
    component.login();
    expect(authServiceSpy.setToken).toHaveBeenCalledWith('mock-token', false);
    expect(navigateSpy).toHaveBeenCalledWith(['/admin']);
  });

  it('passes the checked remember option to storage without adding it to the credentials', () => {
    authServiceSpy.login.and.returnValue(of({ access_token: 'mock-token' }));
    component.loginForm.setValue({ email: 'admin@mail.com', password: 'secret123', rememberMe: true });
    component.login();
    expect(authServiceSpy.login).toHaveBeenCalledWith({ email: 'admin@mail.com', password: 'secret123' });
    expect(authServiceSpy.setToken).toHaveBeenCalledWith('mock-token', true);
  });

  it('shows a connection error when the API is unreachable', () => {
    authServiceSpy.login.and.returnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    component.loginForm.patchValue({ email: 'admin@mail.com', password: 'secret123' });

    component.login();

    expect(component.errorMessage).toBe('Cannot reach the sign-in service. Please try again.');
    expect(authServiceSpy.setToken).not.toHaveBeenCalled();
  });

  it('shows an error when credentials are rejected', () => {
    authServiceSpy.login.and.returnValue(throwError(() => new HttpErrorResponse({ status: 401 })));
    component.loginForm.patchValue({ email: 'admin@mail.com', password: 'secret123' });
    component.login();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent)
      .toContain('Invalid email or password.');
    expect(authServiceSpy.setToken).not.toHaveBeenCalled();
    expect(navigateSpy).not.toHaveBeenCalled();
  });

});
