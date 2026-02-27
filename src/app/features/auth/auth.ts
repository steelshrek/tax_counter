import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './auth.html'
})
export class Auth {
  constructor(
    private auth: AuthService,
    private router: Router,
  ) {}

  loading = false;
  serverError = '';

  loginForm = new FormBuilder().group({
    login: ['', [
      Validators.required,
    ]],
    password: ['', [
      Validators.required,
      Validators.minLength(6)
    ]]
  });

  submit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.serverError = '';

    const { login, password } = this.loginForm.value;

    this.auth.login(login!, password!).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/orders']);
      },
      error: () => {
        this.loading = false;
        this.serverError = 'Invalid email or password';
      }
    });
  }
}
