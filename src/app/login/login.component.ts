import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { LoginService } from '../services/login.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  resetForm: FormGroup;
  hidePassword = true;
  loginError: string | null = null;
  resetError: string | null = null;
  resetSuccess: string | null = null;
  isLoading = false;
  showResetModal = false;

  constructor(
    private fb: FormBuilder,
    private loginService: LoginService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false],
    });
    this.resetForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.checkStoredCredentials();
    }
  }

  checkStoredCredentials(): void {
    if (isPlatformBrowser(this.platformId)) {
      const savedEmail = localStorage.getItem('sindibad_email');
      if (savedEmail) {
        this.loginForm.patchValue({
          email: savedEmail,
          rememberMe: true,
        });
      }
      if (this.loginService.isLoggedIn()) {
        this.router.navigate(['/dashboard']);
        this.isLoading = false;
      }
    }
  }

  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }

  isFieldInvalid(fieldName: string, form: FormGroup = this.loginForm): boolean {
    const field = form.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  onSubmit(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      this.loginForm.get(key)?.markAsTouched();
    });

    if (this.loginForm.invalid) {
      this.handleFormErrors();
      return;
    }

    const { email, password, rememberMe } = this.loginForm.value;

    if (isPlatformBrowser(this.platformId)) {
      if (rememberMe) {
        localStorage.setItem('sindibad_email', email);
      } else {
        localStorage.removeItem('sindibad_email');
      }
    }

    this.performLogin(email, password);
  }

  handleFormErrors(): void {
    if (this.loginForm.get('email')?.invalid && this.loginForm.get('password')?.invalid) {
      this.loginError = 'Please fill in all required fields correctly.';
    } else if (this.loginForm.get('email')?.invalid) {
      this.loginError = 'Please enter a valid email address.';
    } else if (this.loginForm.get('password')?.invalid) {
      this.loginError = 'Password must be at least 6 characters.';
    }
  }

  performLogin(email: string, password: string): void {
    this.isLoading = true;
    this.loginError = null;

    this.loginService.login(email, password).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
        this.isLoading = false;
      },
      error: (err) => {
        this.loginError = err.message || 'Authentication failed';
        this.isLoading = false;
      },
    });
  }

  openResetModal(): void {
    this.showResetModal = true;
    this.resetError = null;
    this.resetSuccess = null;
    this.resetForm.reset();
  }

  closeResetModal(): void {
    this.showResetModal = false;
  }

  onResetSubmit(): void {
    Object.keys(this.resetForm.controls).forEach(key => {
      this.resetForm.get(key)?.markAsTouched();
    });

    if (this.resetForm.invalid) {
      this.resetError = 'Please enter a valid email address.';
      return;
    }

    const { email } = this.resetForm.value;
    this.isLoading = true;
    this.resetError = null;
    this.resetSuccess = null;

    this.loginService.resetPassword(email).subscribe({
      next: (response) => {
        this.resetSuccess = response.message || 'Reset link sent to your email.';
        this.isLoading = false;
      },
      error: (err) => {
        this.resetError = err.message || 'Failed to send reset link.';
        this.isLoading = false;
      },
    });
  }
}