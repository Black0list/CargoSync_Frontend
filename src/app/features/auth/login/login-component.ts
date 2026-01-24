import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
  selector: 'app-login-component',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login-component.html',
  styleUrls: ['./login-component.css'],
})
export class LoginComponent {
  email = '';
  password = '';
  showPassword = false;
  loginError = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) { }

  onLogin() {
    this.authService.login({ email: this.email, password: this.password })
      .subscribe({
        next: (res) => {
          this.toastService.success('Logged in successfully!');

          // Role-based redirection
          const user = this.authService.currentUser();
          if (user?.role === 'ADMIN' || user?.role === 'WAREHOUSE_MANAGER') {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/store']);
          }
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Login failed');
          this.loginError = true;
          this.showPassword = false; // Hide password if error occurs
        }
      });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
}
