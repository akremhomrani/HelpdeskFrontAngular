import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../services/user.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent {
  resetForm: FormGroup;
  token: string = '';
  isValidToken = false;
  loading = false;
  tokenChecked = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService
  ) {
    this.resetForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validator: this.passwordMatchValidator });

    this.route.queryParams.subscribe(params => {
      this.token = params['token'] || '';
      if (this.token) {
        this.checkTokenValidity();
      } else {
        this.tokenChecked = true;
        this.errorMessage = 'No token provided in the URL';
      }
    });
  }

  private passwordMatchValidator(formGroup: FormGroup) {
    const password = formGroup.get('password')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { mismatch: true };
  }

  private checkTokenValidity() {
    this.loading = true;
    this.userService.validateResetToken(this.token).subscribe({
      next: (isValid) => {
        this.isValidToken = isValid;
        this.tokenChecked = true;
        this.loading = false;
        localStorage.removeItem('auth_token');
        if (!isValid) {
          this.errorMessage = 'Invalid or expired token. Please request a new password reset link.';
        }
      },
      error: (err) => {
        this.isValidToken = false;
        this.tokenChecked = true;
        this.loading = false;
        this.errorMessage = 'Error validating token. Please try again.';
        console.error('Error validating token:', err);
      }
    });
  }

  onSubmit() {
    if (this.resetForm.valid && this.isValidToken) {
      this.loading = true;
      this.errorMessage = null;
      const newPassword = this.resetForm.get('password')?.value;
      
      this.userService.resetPassword(this.token, newPassword).subscribe({
        next: () => {
          this.successMessage = 'Password reset successfully! Redirecting to login...';
          localStorage.removeItem('auth_token');
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 1000);
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = 'Error resetting password. Please try again.';
          console.error('Error resetting password:', err);
        }
      });
    }
  }
}