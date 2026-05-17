import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Profile } from '../models/profile.model';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private apiUrl = 'http://localhost:8000/stakeholders/profile';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: token ? `Bearer ${token}` : ''
    });
  }

  getProfile(userId: number): Observable<Profile> {
    return this.http.get<Profile>(`${this.apiUrl}/${userId}`, {
      headers: this.getAuthHeaders()
    });
  }

  updateProfile(userId: number, profile: Partial<Profile>): Observable<Profile> {
    return this.http.put<Profile>(`${this.apiUrl}/${userId}`, profile, {
      headers: this.getAuthHeaders()
    });
  }

  getPosition(userId: number) {
    return this.http.get<any>(
      `${this.apiUrl}/${userId}/position`,
      {
        headers: this.getAuthHeaders()
      }
    );
  }
  
  updatePosition(userId: number, latitude: number, longitude: number) {
    return this.http.put(
      `${this.apiUrl}/${userId}/position`,
      { latitude, longitude },
      {
        headers: this.getAuthHeaders()
      }
    );
  }
}
