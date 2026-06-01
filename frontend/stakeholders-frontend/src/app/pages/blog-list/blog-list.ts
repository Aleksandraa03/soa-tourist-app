import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FollowButtonComponent } from '../../components/follow-button/follow-button';
import { Blog } from '../../models/blog.model';
import { BlogService } from '../../services/blog.service';
import { ProfileService } from '../../services/profile.service';
import { FollowersService } from '../../services/followers.service';

@Component({
  selector: 'app-blog-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FollowButtonComponent],
  templateUrl: './blog-list.html',
  styleUrl: './blog-list.css'
})
export class BlogListComponent implements OnInit {
  blogs: Blog[] = [];
  loading = true;
  errorMessage = '';
  currentUserId = '';
  authorNames: Record<string, string> = {};

  constructor(
    private blogService: BlogService,
    private profileService: ProfileService,
    private followersService: FollowersService,
    private cdr: ChangeDetectorRef
  ) {
    // Fallback for cases where lifecycle timing glitches during hot-reload.
    this.loadBlogs();
  }

  ngOnInit(): void {
    this.loadBlogs();
  }

  loadBlogs(): void {
    this.loading = true;
    this.errorMessage = '';
    this.currentUserId = this.resolveUserId();

    if (this.currentUserId === undefined) return;

    // Učitaj SVE blogove od svih korisnika
    this.blogService.getBlogs(this.currentUserId).subscribe({
      next: (blogs) => {
        this.blogs = blogs;
        this.loadAuthorNames(blogs);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to load blogs.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  formatDate(value: string | undefined): string {
    if (!value) {
      return 'N/A';
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
  }

  isOwnBlog(blog: Blog): boolean {
    return !!this.currentUserId && !!blog.authorId && blog.authorId === this.currentUserId;
  }

  getAuthorLabel(blog: Blog): string {
    if (this.isOwnBlog(blog)) {
      return 'You';
    }

    if (!blog.authorId) {
      return 'Unknown author';
    }

    return this.authorNames[blog.authorId] || `User #${blog.authorId}`;
  }

  private loadAuthorNames(blogs: Blog[]): void {
    const uniqueAuthorIds = Array.from(new Set(blogs.map((blog) => blog.authorId).filter((authorId): authorId is string => !!authorId)));

    uniqueAuthorIds.forEach((authorId) => {
      const numericAuthorId = Number(authorId);
      const updateLabel = (label: string) => {
        this.authorNames[authorId] = label || `User #${authorId}`;
        this.cdr.detectChanges();
      };

      if (Number.isFinite(numericAuthorId)) {
        this.followersService.getUserById(authorId).subscribe({
          next: (user) => {
            const preferred = user?.username || user?.fullName;
            if (preferred) {
              updateLabel(preferred);
              return;
            }

            this.profileService.getProfile(numericAuthorId).subscribe({
              next: (profile) => {
                const label = [profile.firstName, profile.lastName].filter((part) => part.trim() !== '').join(' ');
                updateLabel(label || `User #${authorId}`);
              },
              error: () => updateLabel(`User #${authorId}`)
            });
          },
          error: () => {
            this.profileService.getProfile(numericAuthorId).subscribe({
              next: (profile) => {
                const label = [profile.firstName, profile.lastName].filter((part) => part.trim() !== '').join(' ');
                updateLabel(label || `User #${authorId}`);
              },
              error: () => updateLabel(`User #${authorId}`)
            });
          }
        });
        return;
      }

      updateLabel(`User #${authorId}`);
    });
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