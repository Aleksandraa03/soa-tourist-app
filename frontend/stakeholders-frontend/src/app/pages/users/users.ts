import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FollowersService } from '../../services/followers.service';
import { FollowButtonComponent } from '../../components/follow-button/follow-button';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FollowButtonComponent],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class UsersComponent implements OnInit {
  recommendations: any[] = [];
  following: any[] = [];
  loading = true;
  error = '';
  currentUserId = '';
  private displayNames: Record<string, string> = {};

  constructor(
    private followers: FollowersService,
    private profileService: ProfileService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.currentUserId = this.resolveUserId();
    if (!this.currentUserId) {
      this.error = 'You must be logged in (localStorage.userId missing).';
      this.loading = false;
      return;
    }

    this.loadData(this.currentUserId);
  }

  loadData(userId: string): void {
    this.loading = true;
    this.error = '';

    this.followers.getFollowing(userId).subscribe({
      next: (list) => {
        this.following = list || [];
        this.refreshLabels();
        this.loadRecommendations(userId);
      },
      error: () => {
        this.following = [];
        this.loadRecommendations(userId);
      }
    });
  }

  loadRecommendations(userId: string): void {
    this.followers.getRecommendations(userId, 20).subscribe({
      next: (list) => {
        this.recommendations = list || [];
        this.refreshLabels();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load recommendations.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getDisplayName(userLike: any): string {
    const userId = this.getUserId(userLike);
    if (userId && this.displayNames[userId]) {
      return this.displayNames[userId];
    }

    const username = typeof userLike?.username === 'string' ? userLike.username.trim() : '';
    const fullName = typeof userLike?.fullName === 'string' ? userLike.fullName.trim() : '';

    if (username) {
      return username;
    }

    if (fullName) {
      return fullName;
    }

    if (userId) {
      return /^\d+$/.test(userId) ? `User #${userId}` : 'Legacy user';
    }

    return 'Unknown user';
  }

  getInitial(userLike: any): string {
    const displayName = this.getDisplayName(userLike);
    return displayName ? displayName.charAt(0).toUpperCase() : '?';
  }

  private refreshLabels(): void {
    const allUsers = [...this.following, ...this.recommendations]
      .map((item) => item?.user || item)
      .filter(Boolean);

    for (const userLike of allUsers) {
      const userId = this.getUserId(userLike);
      if (!userId || this.displayNames[userId]) {
        continue;
      }

      this.displayNames[userId] = this.getDisplayNameFromGraph(userLike);

      if (/^\d+$/.test(userId)) {
        this.profileService.getProfile(Number(userId)).subscribe({
          next: (profile) => {
            const profileName = [profile.firstName, profile.lastName].filter((part) => part.trim() !== '').join(' ').trim();
            if (profileName) {
              this.displayNames[userId] = profileName;
              this.cdr.detectChanges();
            }
          },
          error: () => {
            this.cdr.detectChanges();
          }
        });
      }
    }
  }

  private getDisplayNameFromGraph(userLike: any): string {
    const username = typeof userLike?.username === 'string' ? userLike.username.trim() : '';
    const fullName = typeof userLike?.fullName === 'string' ? userLike.fullName.trim() : '';
    const userId = this.getUserId(userLike);

    if (username) {
      return username;
    }

    if (fullName) {
      return fullName;
    }

    if (userId) {
      return /^\d+$/.test(userId) ? `User #${userId}` : 'Legacy user';
    }

    return 'Unknown user';
  }

  private getUserId(userLike: any): string {
    return userLike?.id !== undefined && userLike?.id !== null ? String(userLike.id).trim() : '';
  }

  private resolveUserId(): string {
    const storedUserId = localStorage.getItem('userId') || '';
    if (storedUserId.trim() !== '') {
      return storedUserId;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      return '';
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const userId = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
      return userId !== undefined && userId !== null && String(userId).trim() !== '' ? String(userId) : '';
    } catch {
      return '';
    }
  }
}
