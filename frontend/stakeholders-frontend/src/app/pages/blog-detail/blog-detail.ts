import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Blog } from '../../models/blog.model';
import { Comment } from '../../models/comment.model';
import { CreateCommentRequest } from '../../models/create-comment-request.model';
import { BlogService } from '../../services/blog.service';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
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
  loadingComments = false;
  errorMessage = '';
  successMessage = '';
  currentAuthorId = '';
  currentAuthorName = '';

  constructor(
    private route: ActivatedRoute,
    private blogService: BlogService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.blogId = this.route.snapshot.paramMap.get('blogId') || '';
    this.blog = (history.state?.blog as Blog | undefined) ?? null;
    this.currentAuthorName = localStorage.getItem('username') || '';
    this.currentAuthorId = this.resolveUserId();

    if (this.blogId) {
      this.loadComments();
    }
  }

  loadComments(): void {
    this.loadingComments = true;

    this.blogService.getComments(this.blogId).subscribe({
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
    const storedBlogAuthorId = localStorage.getItem('blogAuthorId');
    if (storedBlogAuthorId && this.isUuid(storedBlogAuthorId)) {
      return storedBlogAuthorId;
    }

    const storedUserId = localStorage.getItem('userId');

    if (storedUserId && this.isUuid(storedUserId)) {
      return storedUserId;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      return '';
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const userId = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];

      if (userId && this.isUuid(String(userId))) {
        return String(userId);
      }

      const generated = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : '00000000-0000-0000-0000-000000000000';

      localStorage.setItem('blogAuthorId', generated);
      return generated;
    } catch {
      const generated = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : '00000000-0000-0000-0000-000000000000';
      localStorage.setItem('blogAuthorId', generated);
      return generated;
    }
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
  }
}