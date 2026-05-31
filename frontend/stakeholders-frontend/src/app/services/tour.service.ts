import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Tour } from '../models/tour.model';
import { CreateTourRequest } from '../models/create-tour-request.model';
import { Review, CreateReviewRequest } from '../models/review.model';

@Injectable({
  providedIn: 'root'
})
export class TourService {

  private apiUrl = 'http://localhost:8000/api/tours';
  private executionUrl = 'http://localhost:8000/api/tour-executions';
  

  constructor(private http: HttpClient) {}

  createTour(request: CreateTourRequest): Observable<Tour> {
    return this.http.post<Tour>(this.apiUrl, request);
  }

  getToursByAuthor(authorId: number): Observable<Tour[]> {
    return this.http.get<Tour[]>(`${this.apiUrl}/author/${authorId}`);
  }

  getTours(): Observable<Tour[]> {
    return this.http.get<Tour[]>(this.apiUrl);
  }

  getTourById(tourId: string): Observable<Tour> {
    return this.http.get<Tour>(`${this.apiUrl}/${tourId}`);
  }

  getReviews(tourId: string): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.apiUrl}/${tourId}/reviews`);
  }

  createReview(tourId: string, request: CreateReviewRequest): Observable<Review> {
    return this.http.post<Review>(`${this.apiUrl}/${tourId}/reviews`, request);
  }

  publishTour(tourId: string): Observable<Tour> {
    return this.http.put<Tour>(
      `${this.apiUrl}/${tourId}/publish`,
      {}
    );
  }

  archiveTour(tourId: string): Observable<Tour> {
    return this.http.put<Tour>(
      `${this.apiUrl}/${tourId}/archive`,
      {}
    );
  }

  getPublishedTours(): Observable<Tour[]> {
    return this.http.get<Tour[]>(`${this.apiUrl}/published`);
  }

  getPublishedTourById(tourId: string): Observable<Tour> {
    return this.http.get<Tour>(`${this.apiUrl}/published/${tourId}`);
  }

  activateTour(tourId: string): Observable<Tour> {
    return this.http.put<Tour>(
      `${this.apiUrl}/${tourId}/activate`,
      {}
    );
  }

  startTourExecution(
    touristId: string,
    tourId: string,
    latitude: number,
    longitude: number
  ): Observable<any> {

    return this.http.post(
      `${this.executionUrl}/start`,
      {
        touristId,
        tourId,
        latitude,
        longitude
      }
    );
  }

  checkKeyPointReached(
    executionId: string,
    latitude: number,
    longitude: number
  ): Observable<any> {

    return this.http.post(
      `${this.executionUrl}/${executionId}/check-key-point`,
      {
        latitude,
        longitude
      }
    );
  }

  completeTourExecution(executionId: string): Observable<any> {

  return this.http.post(
    `${this.executionUrl}/${executionId}/complete`,
    {}
  );
}

abandonTourExecution(executionId: string): Observable<any> {

  return this.http.post(
    `${this.executionUrl}/${executionId}/abandon`,
    {}
  );
}

  getTourExecution(executionId: string): Observable<any> {
    return this.http.get(
      `${this.executionUrl}/${executionId}`
    );
  }
}