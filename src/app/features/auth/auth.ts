import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './auth.html',
  styleUrls: ['./auth.css'],
})
export class Auth {
  private readonly authService = inject(AuthService);
  private readonly fb          = inject(FormBuilder);

  loading  = signal(false);
  errorMsg = signal('');

  loginForm = this.fb.group({
    login:    ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit() {
    if (this.loginForm.invalid) return;

    this.loading.set(true);
    this.errorMsg.set('');

    const { login, password } = this.loginForm.value;

    this.authService.login(login!, password!).subscribe({
      next: () => {
        // навигация уже внутри authService.login через router.navigate(['/orders'])
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(
          err.status === 401
            ? 'Invalid email or password'
            : err.error?.message || 'Something went wrong'
        );
      },
    });
  }
  isInvalid(field: string): boolean {
    const c = this.loginForm.get(field);
    return !!(c?.invalid && c?.touched);
  }
}
