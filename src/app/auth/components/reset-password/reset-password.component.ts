import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
})
export class ResetPasswordComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly token = inject(ActivatedRoute).snapshot.fragment ?? '';
  private readonly destroyRef = inject(DestroyRef);
  readonly form = new FormGroup({
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6), Validators.maxLength(20)] }),
    confirmation: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  invalidLink = !/^[A-Za-z0-9_-]{43}$/.test(this.token);
  submitting = false;
  errorMessage = '';

  submit(): void {
    if (this.form.invalid || this.submitting || this.invalidLink) return;
    this.errorMessage = '';
    const { password, confirmation } = this.form.getRawValue();
    if (password !== confirmation) {
      this.errorMessage = 'Passwords must match.';
      return;
    }

    this.submitting = true;
    this.auth.resetPassword(this.token, password).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.submitting = false)
    ).subscribe({
      next: () => {
        this.auth.clearSession();
        void this.router.navigate(['/auth/login'], { replaceUrl: true, queryParams: { status: 'password-reset' } });
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 400) this.invalidLink = true;
        else this.errorMessage = 'Unable to change your password. Please try again.';
      },
    });
  }
}
