import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'http://localhost:5258/api/users';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getAllUsers(): Observable<User[]> {
  const headers = this.getAuthHeaders();
  return this.http.get<User[]>(`${this.apiUrl}?t=${Date.now()}`, { headers });
    }

  blockUser(id: number): Observable<string> {
    const headers = this.getAuthHeaders();
    return this.http.put(`${this.apiUrl}/block/${id}`, {}, {
      headers,
      responseType: 'text'
    });
  }
}