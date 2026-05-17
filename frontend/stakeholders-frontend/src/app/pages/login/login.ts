import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { FollowersService } from '../../services/followers.service';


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
    private followersService: FollowersService,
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
        this.storeUserIdFromToken(res.token.token);
        this.registerUserInFollowersGraph();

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

  private storeUserIdFromToken(token: string): void {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const userId = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];

      if (userId !== undefined && userId !== null && String(userId).trim() !== '') {
        localStorage.setItem('userId', String(userId));
      }
    } catch {
      // Ignore malformed token payload here; profile page can still resolve it later.
    }
  }

  private registerUserInFollowersGraph(): void {
    const userId = localStorage.getItem('userId') || '';
    const username = localStorage.getItem('username') || '';

    if (!userId || !username) {
      return;
    }

    this.followersService.upsertUser({ id: userId, username }).subscribe({
      next: () => undefined,
      error: () => undefined
    });
  }
}

