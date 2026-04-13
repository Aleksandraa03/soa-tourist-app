import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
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
  successMessage: string = '';

  constructor(
  private adminService: AdminService,
  private cdr: ChangeDetectorRef,
  private ngZone: NgZone
) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
  this.loading = true;

  this.adminService.getAllUsers().subscribe({
    next: (data) => {
      console.log('USERS RESPONSE:', data);
      this.users = [...data];
      this.loading = false;
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Greška pri učitavanju korisnika:', err);
      this.errorMessage = 'Neuspešno učitavanje korisnika.';
      this.loading = false;
      this.cdr.detectChanges();
    }
  });
}

  onBlockUser(userId: number): void {
  this.errorMessage = '';
  this.successMessage = '';

  this.adminService.blockUser(userId).subscribe({
    next: () => {
      this.successMessage = 'User blocked successfully.';

      this.users = this.users.map(user =>
        user.id === userId
          ? { ...user, isBlocked: true }
          : user
      );
      this.cdr.detectChanges();

      setTimeout(() => {
        this.successMessage = '';
        this.cdr.detectChanges();
      }, 2000);
    },
    error: (err) => {
      console.error('Greška pri blokiranju korisnika:', err);
      this.errorMessage = 'Failed to block user.';
      this.cdr.detectChanges();
    }
  });
}
}