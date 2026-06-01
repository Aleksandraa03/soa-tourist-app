import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FollowButtonComponent } from '../../components/follow-button/follow-button';
import { ActivatedRoute } from '@angular/router';
import { Blog } from '../../models/blog.model';
import { Comment } from '../../models/comment.model';
import { CreateCommentRequest } from '../../models/create-comment-request.model';
import { BlogService } from '../../services/blog.service';
import { FollowersService } from '../../services/followers.service';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, FollowButtonComponent],
  templateUrl: './blog-detail.html',
  styleUrl: './blog-detail.css'
})
export class BlogDetailComponent implements OnInit {
  blogId = '';
  blog: Blog | null = null;
  comments: Comment[] = [];
  pageSize = 5;
  currentPage = 1;
  commentText = '';
  loadingBlog = true;
  loadingComments = false;
  accessDenied = false;
  errorMessage = '';
  successMessage = '';
  currentAuthorId = '';
  currentAuthorName = '';
  authorDisplayName = '';
  isFollowingAuthor = false;
  isOwner = false;
  checkingFollowStatus = false;

  isLiked = false;
  likesCount = 0;
  likeInProgress = false;

  constructor(
    private route: ActivatedRoute,
    private blogService: BlogService,
    private followersService: FollowersService,
    private profileService: ProfileService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.blogId = this.route.snapshot.paramMap.get('blogId') || '';
    this.currentAuthorName = localStorage.getItem('username') || '';
    this.currentAuthorId = this.resolveUserId();

    if (this.blogId) {
      this.loadBlog();
    }
  }

  private loadBlog(): void {
    if (!this.currentAuthorId) {
      this.loadingBlog = false;
      this.accessDenied = true;
      this.errorMessage = 'You must be logged in to view this blog.';
      return;
    }

    this.loadingBlog = true;
    this.blogService.getBlogById(this.blogId, this.currentAuthorId).subscribe({
      next: (blog) => {
        this.blog = blog;
        this.isOwner = blog.authorId === this.currentAuthorId;
        this.isFollowingAuthor = true;
        this.setAuthorDisplayName(blog.authorId);
        this.loadingBlog = false;
        this.accessDenied = false;

        this.isLiked = !!blog.isLiked;
        this.likesCount = blog.likesCount ?? 0;

        this.loadComments();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loadingBlog = false;
        this.accessDenied = true;

        if (err?.status === 403) {
          this.errorMessage = 'You can only read blogs from users you follow.';
        } else {
          this.errorMessage = 'Failed to load blog.';
        }

        this.cdr.detectChanges();
      }
    });
  }

  private setAuthorDisplayName(authorId?: string): void {
    if (!authorId) {
      this.authorDisplayName = 'Unknown author';
      return;
    }

    if (this.isOwner) {
      this.authorDisplayName = 'You';
      return;
    }

    const numericAuthorId = Number(authorId);
    if (!Number.isFinite(numericAuthorId)) {
      this.authorDisplayName = `User #${authorId}`;
      return;
    }

    this.followersService.getUserById(authorId).subscribe({
      next: (user) => {
        const preferred = user?.username || user?.fullName;
        if (preferred) {
          this.authorDisplayName = preferred;
          this.cdr.detectChanges();
          return;
        }

        this.profileService.getProfile(numericAuthorId).subscribe({
          next: (profile) => {
            const label = [profile.firstName, profile.lastName].filter((part) => part.trim() !== '').join(' ');
            this.authorDisplayName = label || `User #${authorId}`;
            this.cdr.detectChanges();
          },
          error: () => {
            this.authorDisplayName = `User #${authorId}`;
            this.cdr.detectChanges();
          }
        });
      },
      error: () => {
        this.profileService.getProfile(numericAuthorId).subscribe({
          next: (profile) => {
            const label = [profile.firstName, profile.lastName].filter((part) => part.trim() !== '').join(' ');
            this.authorDisplayName = label || `User #${authorId}`;
            this.cdr.detectChanges();
          },
          error: () => {
            this.authorDisplayName = `User #${authorId}`;
            this.cdr.detectChanges();
          }
        });
      }
    });
  }

  private checkFollowStatus(): void {
    if (!this.blog?.authorId || !this.currentAuthorId) {
      return;
    }

    if (this.blog.authorId === this.currentAuthorId) {
      this.isOwner = true;
      this.isFollowingAuthor = true;
      this.checkingFollowStatus = false;
      return;
    }

    this.checkingFollowStatus = true;
    this.followersService.isFollowing(this.currentAuthorId, this.blog.authorId).subscribe({
      next: (res) => {
        this.isFollowingAuthor = !!res?.isFollowing;
        this.checkingFollowStatus = false;
        this.cdr.detectChanges();
      },
      error: () => {
        // On error, assume not following (safer)
        this.isFollowingAuthor = false;
        this.checkingFollowStatus = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadComments(): void {
    if (!this.blog || this.accessDenied || (!this.isOwner && !this.isFollowingAuthor)) {
      return;
    }

    this.loadingComments = true;

    this.blogService.getComments(this.blogId, this.currentAuthorId).subscribe({
      next: (comments) => {
        this.comments = comments;
        this.currentPage = 1;
        this.loadingComments = false;

        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to load comments.';
        this.loadingComments = false;
        this.cdr.detectChanges();
      }
    });
  }

  submitComment(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.commentText.trim()) {
      this.errorMessage = 'Comment text is required.';
      return;
    }

    if (!this.currentAuthorId || !this.currentAuthorName) {
      this.errorMessage = 'You must be logged in to comment.';
      return;
    }

    if (!this.isOwner && !this.isFollowingAuthor) {
      this.errorMessage = 'You must follow the author before you can comment on this blog.';
      return;
    }

    const request: CreateCommentRequest = {
      authorId: this.currentAuthorId,
      authorName: this.currentAuthorName,
      text: this.commentText.trim()
    };

    this.blogService.createComment(this.blogId, request).subscribe({
      next: (createdComment) => {
        this.comments = [createdComment, ...this.comments];
        this.currentPage = 1;
        this.commentText = '';
        this.successMessage = 'Comment saved successfully.';
        this.errorMessage = '';
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to save comment. Check that blog service is running and try again.';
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

  get pagedComments(): Comment[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.comments.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.comments.length / this.pageSize));
  }

  goToPreviousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage -= 1;
    }
  }

  goToNextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage += 1;
    }
  }

  private resolveUserId(): string {
    const storedUserId = localStorage.getItem('userId');

    if (storedUserId && storedUserId.trim() !== '') {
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
    } catch {
      return '';
    }

    return '';
  }

  toggleLike(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.blog || !this.currentAuthorId) {
      this.errorMessage = 'You must be logged in to like a blog.';
      return;
    }

    this.likeInProgress = true;

    this.blogService.toggleBlogLike(this.blog.id, this.currentAuthorId).subscribe({
      next: (response) => {
        this.isLiked = response.isLiked;
        this.likesCount = response.likesCount;

        if (this.blog) {
          this.blog.isLiked = response.isLiked;
          this.blog.likesCount = response.likesCount;
        }

        this.likeInProgress = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to update like.';
        this.likeInProgress = false;
        this.cdr.detectChanges();
      }
    });
  }
}