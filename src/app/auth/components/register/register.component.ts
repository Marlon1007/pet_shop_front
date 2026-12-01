import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  errorMessage = '';
  submitting = false;

  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.pattern(/\S/), Validators.required, Validators.maxLength(100)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.maxLength(100)] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6), Validators.maxLength(20)] }),
    confirmation: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  submit(): void {
    if (this.submitting) return;
    this.form.markAllAsTouched();
    this.errorMessage = '';
    const { name, email, password, confirmation } = this.form.getRawValue();
    if (this.form.invalid) return;
    if (password !== confirmation) {
      this.errorMessage = 'Passwords must match.';
      return;
    }

    this.submitting = true;
    this.auth.register({ name: name.trim(), email, password }).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.submitting = false)
    ).subscribe({
      next: () => void this.router.navigate(['/auth/login'], { queryParams: { status: 'registered' } }),
      error: (error: HttpErrorResponse) => {
        this.errorMessage = error.status === 409
          ? 'An account already exists with this email.'
          : 'Unable to create your account. Please try again.';
      },
    });
  }
}
