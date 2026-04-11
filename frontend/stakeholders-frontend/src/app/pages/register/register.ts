import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';




@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {
  username = '';
  email = '';
  password = '';
  role = '';
  errorMessage = '';
  successMessage = '';


    constructor(
    private authService: AuthService,
    private router: Router
  ) {}


  register() {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.username || !this.email || !this.password || !this.role) {
      this.errorMessage = 'All fields are required.';
      return;
    }

    if (!this.email.includes('@')) {
      this.errorMessage = 'Email must contain @.';
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters long.';
      return;
    }

    const data = {
      username: this.username,
      email: this.email,
      password: this.password,
      role: this.role
    };

    this.authService.register(data).subscribe({
      next: (res) => {
      console.log('Uspešno registrovan', res);
      this.successMessage = 'Registration successful!';

      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 1000);
    },


      error: (err) => {
        console.error('Greška', err);
        this.errorMessage = 'Registration failed.';
      }
    });
  }

  
}
