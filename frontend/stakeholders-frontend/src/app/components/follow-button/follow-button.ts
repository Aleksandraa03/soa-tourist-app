import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FollowersService } from '../../services/followers.service';

@Component({
  selector: 'app-follow-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './follow-button.html'
})
export class FollowButtonComponent implements OnInit {
  @Input() targetUserId?: string;

  isFollowing = false;
  loading = true;
  error = '';

  constructor(private followers: FollowersService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    const currentUserId = this.resolveUserId();
    if (!currentUserId || !this.targetUserId) {
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.checkFollowing(currentUserId, this.targetUserId);
  }

  private checkFollowing(currentUserId: string, targetId: string) {
    this.loading = true;
    this.followers.isFollowing(currentUserId, targetId).subscribe({
      next: (res) => {
        this.isFollowing = !!res?.isFollowing;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to check relation.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  toggleFollow(): void {
    this.error = '';
    const currentUserId = this.resolveUserId();
    if (!currentUserId || !this.targetUserId) {
      this.error = 'Missing user id.';
      return;
    }

    if (this.isFollowing) {
      this.followers.unfollow(currentUserId, this.targetUserId).subscribe({
        next: () => {
          this.isFollowing = false;
          this.cdr.detectChanges();
        },
        error: () => (this.error = 'Failed to unfollow')
      });
    } else {
      this.followers.follow(currentUserId, this.targetUserId).subscribe({
        next: () => {
          this.isFollowing = true;
          this.cdr.detectChanges();
        },
        error: () => (this.error = 'Failed to follow')
      });
    }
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
      if (userId !== undefined && userId !== null && String(userId).trim() !== '') {
        return String(userId);
      }
      return '';
    } catch {
      return '';
    }
  }
}
