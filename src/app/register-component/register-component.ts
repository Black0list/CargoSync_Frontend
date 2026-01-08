import { Component } from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {AuthService} from '../services/auth-service';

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
  error = '';
  role = 'CLIENT';
  confirmPassword = '';
  acceptTerms = false;

  constructor(private authService : AuthService, private router : Router) {
  }

  onRegister() {
    this.authService.register({ name: this.name, email: this.email, password: this.password, role: this.role })
      .subscribe({
        next: (res) => {
          this.router.navigate(['/login'])
        },
        error: (err) => {
          this.error = err.error.message;
        }
      })
  }
}
