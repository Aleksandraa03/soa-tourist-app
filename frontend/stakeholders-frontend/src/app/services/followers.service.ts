import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface FollowRequest {
  followerId: string;
  followingId: string;
}

@Injectable({
  providedIn: 'root'
})
export class FollowersService {
  // followers-service URL; adjust if you proxy via API gateway
  private baseUrl = 'http://localhost:3004/api/followers';

  constructor(private http: HttpClient) {}

  upsertUser(user: { id: string; username: string }): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/users`, user);
  }

  follow(followerId: string, followingId: string): Observable<any> {
    const payload: FollowRequest = { followerId, followingId };
    return this.http.post<any>(`${this.baseUrl}/follow`, payload);
  }

  unfollow(followerId: string, followingId: string): Observable<any> {
    const payload: FollowRequest = { followerId, followingId };
    return this.http.post<any>(`${this.baseUrl}/unfollow`, payload);
  }

  isFollowing(userId: string, targetId: string): Observable<{ isFollowing: boolean }> {
    return this.http.get<{ isFollowing: boolean }>(`${this.baseUrl}/${encodeURIComponent(userId)}/is-following/${encodeURIComponent(targetId)}`);
  }

  getFollowing(userId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${encodeURIComponent(userId)}/following`);
  }

  getFollowers(userId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${encodeURIComponent(userId)}/followers`);
  }

  getRecommendations(userId: string, limit = 10): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${encodeURIComponent(userId)}/recommendations?limit=${limit}`);
  }

  getUserById(userId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/users/${encodeURIComponent(userId)}`);
  }
}

