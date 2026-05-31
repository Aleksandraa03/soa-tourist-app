import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CheckoutResponse, ShoppingCart, TourPurchaseView } from '../models/purchase.model';

@Injectable({
  providedIn: 'root'
})
export class PurchaseService {
  private apiUrl = 'http://localhost:8000/api/purchase';

  constructor(private http: HttpClient) {}

  getTourDetails(tourId: string): Observable<TourPurchaseView> {
    const touristId = this.getTouristId();
    let options: { params?: HttpParams } = {};
    if (touristId) {
      options = { params: new HttpParams().set('touristId', touristId) };
    }
    return this.http.get<TourPurchaseView>(`${this.apiUrl}/tours/${tourId}`, options);
  }

  getPurchasedTours(): Observable<TourPurchaseView[]> {
    return this.http.get<TourPurchaseView[]>(`${this.apiUrl}/tours`, {
      params: new HttpParams().set('touristId', this.requireTouristId())
    });
  }

  getPurchasedAndArchivedTours(): Observable<TourPurchaseView[]> {
  return this.http.get<TourPurchaseView[]>(
    `${this.apiUrl}/tourist/${this.requireTouristId()}/tours`
  );
}
  getCart(): Observable<ShoppingCart> {
    return this.http.get<ShoppingCart>(`${this.apiUrl}/cart/${this.requireTouristId()}`);
  }

  

  addToCart(tourId: string): Observable<ShoppingCart> {
    return this.http.post<ShoppingCart>(`${this.apiUrl}/cart/${this.requireTouristId()}/items/${tourId}`, {});
  }

  removeFromCart(tourId: string): Observable<ShoppingCart> {
    return this.http.delete<ShoppingCart>(`${this.apiUrl}/cart/${this.requireTouristId()}/items/${tourId}`);
  }

  checkout(): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>(`${this.apiUrl}/cart/${this.requireTouristId()}/checkout`, {});
  }

  private getTouristId(): string {
    return localStorage.getItem('userId') || '';
  }

  private requireTouristId(): string {
    const touristId = this.getTouristId();
    if (!touristId) {
      throw new Error('User must be logged in.');
    }

    return touristId;
  }
}