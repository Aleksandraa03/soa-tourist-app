import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  usernameOrEmail = '';
  password = '';
  errorMessage = '';
  successMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  login() {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.usernameOrEmail || !this.password) {
      this.errorMessage = 'All fields are required.';
      return;
    }

    const data = {
      usernameOrEmail: this.usernameOrEmail,
      password: this.password
    };

    this.authService.login(data).subscribe({
      next: (res) => {
        console.log('Login successful', res);

        localStorage.setItem('token', res.token.token);
        localStorage.setItem('username', res.token.username);
        localStorage.setItem('role', res.token.role);

        this.successMessage = 'Login successful!';

        const role = res.token.role;

        setTimeout(() => {
          if (role === 'Administrator') {
            this.router.navigate(['/admin/users']);
          } else {
            this.router.navigate(['/profile']);
          }
        }, 700);
      },

      error: (err) => {
        console.error('Login failed', err);
        this.errorMessage = err.error?.message || 'Login failed.';
      }
    });
  }
}

