import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { PurchaseService } from '../../services/purchase.service';
import { ShoppingCart, TourPurchaseToken } from '../../models/purchase.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class CartComponent implements OnInit {
  cart: ShoppingCart | null = null;
  checkoutTokens: TourPurchaseToken[] = [];
  loading = true;
  working = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private purchaseService: PurchaseService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCart();
  }

  private normalizeCartResponse(raw: any): ShoppingCart {
    if (!raw) {
      return { id: '', touristId: 0, items: [], totalPrice: 0 };
    }

    const items = (raw.items || []).map((it: any) => ({
      tourId: it.tour_id || it.tourId || '',
      tourName: it.tour_name || it.tourName || '',
      price: typeof it.price === 'number' ? it.price : (it.price ? Number(it.price) : 0),
    }));

    const totalPrice = (raw.total_price !== undefined && raw.total_price !== null) ? raw.total_price : (raw.totalPrice !== undefined ? raw.totalPrice : 0);

    return {
      id: raw.id || '',
      touristId: raw.tourist_id ? Number(raw.tourist_id) : (raw.touristId ? Number(raw.touristId) : 0),
      items,
      totalPrice,
      updatedAt: raw.updated_at || raw.updatedAt || undefined,
    };
  }

  private normalizeTokensResponse(rawTokens: any): TourPurchaseToken[] {
    if (!rawTokens) return [];
    return (rawTokens || []).map((t: any) => ({
      id: t.id || '',
      touristId: t.tourist_id ? Number(t.tourist_id) : (t.touristId ? Number(t.touristId) : 0),
      tourId: t.tour_id || t.tourId || '',
      tourName: t.tour_name || t.tourName || '',
      purchasedAt: t.purchased_at || t.purchasedAt || '',
    }));
  }

  loadCart(): void {
    this.loading = true;
    this.errorMessage = '';

    try {
      this.purchaseService.getCart().subscribe({
        next: (cart) => {
          this.cart = this.normalizeCartResponse(cart);
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.errorMessage = 'Failed to load shopping cart.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
    } catch {
      this.errorMessage = 'You must be logged in to access the cart.';
      this.loading = false;
    }
  }

  removeItem(tourId: string): void {
    this.working = true;
    try {
      this.purchaseService.removeFromCart(tourId).subscribe({
        next: (cart) => {
          this.cart = this.normalizeCartResponse(cart);
          this.working = false;
          this.successMessage = 'Item removed from cart.';
          this.cdr.detectChanges();
        },
        error: () => {
          this.errorMessage = 'Failed to remove item from cart.';
          this.working = false;
          this.cdr.detectChanges();
        }
      });
    } catch {
      this.errorMessage = 'You must be logged in to modify the cart.';
      this.working = false;
    }
  }

  checkout(): void {
    this.working = true;
    this.successMessage = '';
    this.errorMessage = '';

    try {
      this.purchaseService.checkout().subscribe({
        next: (response) => {
          this.cart = this.normalizeCartResponse(response.cart);
          this.checkoutTokens = this.normalizeTokensResponse(response.tokens);
          this.successMessage = 'Checkout completed successfully.';
          this.working = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.errorMessage = 'Checkout failed.';
          this.working = false;
          this.cdr.detectChanges();
        }
      });
    } catch {
      this.errorMessage = 'You must be logged in to checkout.';
      this.working = false;
    }
  }

  goToTours(): void {
    this.router.navigate(['/tours-list']);
  }
}