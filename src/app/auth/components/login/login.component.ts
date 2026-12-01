import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService, LoginCredentials } from '../../services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { LayoutService } from '../../../admin/layout/service/app.layout.service';
import { finalize } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  public layoutService = inject(LayoutService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly statusMessage = inject(ActivatedRoute).snapshot.queryParamMap.get('status');
  errorMessage = '';
  submitting = false;

  readonly loginForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email]
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    rememberMe: new FormControl(false, { nonNullable: true })
  });

  login(): void {
    this.errorMessage = '';
    if (this.loginForm.invalid || this.submitting) {
      return;
    }

    const { email, password, rememberMe } = this.loginForm.getRawValue();
    const credentials: LoginCredentials = { email, password };
    this.submitting = true;
    this.authService.login(credentials).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.submitting = false)
    ).subscribe({
      next: (res) => {
        if (res.access_token) {
          this.authService.setToken(res.access_token, rememberMe);
          this.router.navigate(['/admin']);
        } else {
          this.errorMessage = 'Unable to sign in. Please try again.';
        }
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 0) {
          this.errorMessage = 'Cannot reach the sign-in service. Please try again.';
        } else if (error.status === 401) {
          this.errorMessage = 'Invalid email or password.';
        } else {
          this.errorMessage = 'Unable to sign in. Please try again.';
        }
      }
    });
  }

  // Slide alias for funIngresar()
  funIngresar(): void {
    this.login();
  }
}
