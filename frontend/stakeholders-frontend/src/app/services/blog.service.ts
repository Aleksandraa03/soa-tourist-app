import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Blog, ToggleBlogLikeResponse } from '../models/blog.model';
import { Comment } from '../models/comment.model';
import { CreateCommentRequest } from '../models/create-comment-request.model';


@Injectable({
  providedIn: 'root'
})
export class BlogService {
  // Point to blogs-service; adjust if you use an API gateway.
  private apiUrl = 'http://localhost:8000/api/blogs';

  constructor(private http: HttpClient) { }

  getBlogs(userId?: string, all: boolean = false): Observable<Blog[]> {
    if (all) {
      return this.http.get<Blog[]>(`${this.apiUrl}?all=true`);
    }
    if (userId) {
      return this.http.get<Blog[]>(`${this.apiUrl}?userId=${encodeURIComponent(userId)}`);
    }
    return this.http.get<Blog[]>(`${this.apiUrl}?all=true`);
  }

  getComments(blogId: string, userId: string): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.apiUrl}/${blogId}/comments?userId=${encodeURIComponent(userId)}`);
  }

  getBlogById(blogId: string, userId: string): Observable<Blog> {
    return this.http.get<Blog>(`${this.apiUrl}/${blogId}?userId=${encodeURIComponent(userId)}`);
  }

  createComment(blogId: string, request: CreateCommentRequest): Observable<Comment> {
    return this.http.post<Comment>(`${this.apiUrl}/${blogId}/comments`, request);
  }

  createBlog(blog: any): Observable<Blog> {
    return this.http.post<Blog>(`${this.apiUrl}`, blog);
  }

  toggleBlogLike(blogId: string, userId: string): Observable<ToggleBlogLikeResponse> {
    return this.http.post<ToggleBlogLikeResponse>(`${this.apiUrl}/like`, {
      blogId,
      userId
    });
  }
}