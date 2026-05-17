import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Tour } from '../models/tour.model';
import { CreateTourRequest } from '../models/create-tour-request.model';

@Injectable({
  providedIn: 'root'
})
export class TourService {
  private apiUrl = 'http://localhost:8000/api/tours';

  constructor(private http: HttpClient) {}

  createTour(request: CreateTourRequest): Observable<Tour> {
    return this.http.post<Tour>(this.apiUrl, request);
  }

  getToursByAuthor(authorId: number): Observable<Tour[]> {
    return this.http.get<Tour[]>(`${this.apiUrl}/author/${authorId}`);
  }
}
