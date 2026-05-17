import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KeyPoint } from '../models/key-point.model';

@Injectable({
  providedIn: 'root'
})
export class KeyPointService {
  private apiUrl = 'http://localhost:8000/api/key-points';

  constructor(private http: HttpClient) {}

  createKeyPoint(keyPoint: KeyPoint): Observable<KeyPoint> {
    return this.http.post<KeyPoint>(this.apiUrl, keyPoint);
  }

  getKeyPointsByTourId(tourId: string): Observable<KeyPoint[]> {
    return this.http.get<KeyPoint[]>(`${this.apiUrl}/tour/${tourId}`);
  }

  updateKeyPoint(id: string, keyPoint: KeyPoint): Observable<KeyPoint> {
    return this.http.put<KeyPoint>(`${this.apiUrl}/${id}`, keyPoint);
  }

  deleteKeyPoint(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
