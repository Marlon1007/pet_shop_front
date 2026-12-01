import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
})
export class ForgotPasswordComponent {
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.maxLength(100)] }),
  });
  submitting = false;
  sent = false;
  errorMessage = '';

  submit(): void {
    if (this.form.invalid || this.submitting) return;
    this.sent = false;
    this.errorMessage = '';
    this.submitting = true;
    this.auth.requestPasswordReset(this.form.controls.email.value).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.submitting = false)
    ).subscribe({
      next: () => this.sent = true,
      error: () => this.errorMessage = 'Unable to request a reset link. Please try again.',
    });
  }
}
