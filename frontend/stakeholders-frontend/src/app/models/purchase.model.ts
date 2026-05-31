import { KeyPoint } from './key-point.model';
import { TourDuration } from './tour.model';

export interface PurchaseOrderItem {
  tourId: string;
  tourName: string;
  price: number;
}

export interface ShoppingCart {
  id: string;
  touristId: number;
  items: PurchaseOrderItem[];
  totalPrice: number;
  updatedAt?: string;
}

export interface TourPurchaseToken {
  id: string;
  touristId: number;
  tourId: string;
  tourName: string;
  purchasedAt: string;
}

export interface CheckoutResponse {
  cart: ShoppingCart;
  tokens: TourPurchaseToken[];
}

export interface TourPurchaseView {
  id: string;
  name: string;
  description: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  tags: string[];
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  price: number;
  lengthInKm: number;
  durations: TourDuration[];
  firstKeyPoint?: KeyPoint;
  keyPoints: KeyPoint[];
  purchased: boolean;
}