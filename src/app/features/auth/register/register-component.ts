import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
  selector: 'app-register-component',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register-component.html',
  styleUrl: './register-component.css',
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  role = 'CLIENT';
  confirmPassword = '';
  acceptTerms = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) {
  }

  onRegister() {
    this.authService.register({ name: this.name, email: this.email, password: this.password, role: this.role })
      .subscribe({
        next: (res) => {
          this.toastService.success('Account created successfully! Please login.');
          this.router.navigate(['/login'])
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Registration failed');
        }
      })
  }
}
