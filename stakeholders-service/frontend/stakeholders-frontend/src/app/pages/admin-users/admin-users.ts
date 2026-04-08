import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.css'
})
export class AdminUsersComponent implements OnInit {
  users: User[] = [];
  loading = true;
  errorMessage = '';

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.adminService.getAllUsers().subscribe({
      next: (data) => {
        console.log('USERS RESPONSE:', data);
        this.users = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Greška pri učitavanju korisnika:', err);
        this.errorMessage = 'Neuspešno učitavanje korisnika.';
        this.loading = false;
      }
    });
  }
}