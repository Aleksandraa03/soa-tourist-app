import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProfileService } from '../../services/profile.service';
import { Profile } from '../../models/profile.model';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class ProfileComponent implements OnInit {
  profile: Profile = {
    userId: 0,
    firstName: '',
    lastName: '',
    profilePicture: '',
    biography: '',
    motto: ''
  };

  editProfile: Profile = {
    userId: 0,
    firstName: '',
    lastName: '',
    profilePicture: '',
    biography: '',
    motto: ''
  };

  loading = true;
  saving = false;
  errorMessage = '';
  successMessage = '';
  isEditModalOpen = false;

  username = localStorage.getItem('username') || '';

  constructor(
    private profileService: ProfileService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('ngOnInit fired');
    this.loadProfile();
  }

  getUserIdFromToken(): number | null {
    const token = localStorage.getItem('token');
    console.log('TOKEN:', token);

    if (!token) {
      return null;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      console.log('PAYLOAD:', payload);

      const userId =
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];

      return userId ? Number(userId) : null;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  loadProfile(): void {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const userId = this.getUserIdFromToken();
    console.log('Resolved userId:', userId);

    if (userId) {
      localStorage.setItem('userId', userId.toString());
    }
    
    if (!userId) {
      this.errorMessage = 'User is not logged in.';
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.profileService.getProfile(userId).subscribe({
      next: (data) => {
        console.log('PROFILE RESPONSE:', data);

        this.profile = {
          userId: data.userId,
          firstName: data.firstName ?? '',
          lastName: data.lastName ?? '',
          profilePicture: data.profilePicture ?? '',
          biography: data.biography ?? '',
          motto: data.motto ?? ''
        };

        this.loading = false;
        console.log('Loading after success:', this.loading);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load profile:', err);
        this.errorMessage = 'Failed to load profile.';
        this.loading = false;
        console.log('Loading after error:', this.loading);
        this.cdr.detectChanges();
      }
    });
  }

  openEditModal(): void {
    this.editProfile = { ...this.profile };
    this.errorMessage = '';
    this.successMessage = '';
    this.isEditModalOpen = true;
  }

  closeEditModal(): void {
    this.isEditModalOpen = false;
  }

  saveProfile(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.editProfile.firstName || !this.editProfile.lastName) {
      this.errorMessage = 'First name and last name are required.';
      return;
    }

    this.saving = true;

    this.profileService.updateProfile(this.editProfile.userId, this.editProfile).subscribe({
      next: (updated) => {
        this.profile = {
          userId: updated.userId,
          firstName: updated.firstName ?? '',
          lastName: updated.lastName ?? '',
          profilePicture: updated.profilePicture ?? '',
          biography: updated.biography ?? '',
          motto: updated.motto ?? '',
        };

        this.successMessage = 'Profile updated successfully.';
        this.saving = false;
        this.isEditModalOpen = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to update profile:', err);
        this.errorMessage = 'Failed to update profile.';
        this.saving = false;
        this.cdr.detectChanges();
      }
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        this.editProfile.profilePicture = reader.result as string;
    };

    reader.readAsDataURL(file);
}
}

