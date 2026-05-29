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

  loadCart(): void {
    this.loading = true;
    this.errorMessage = '';

    try {
      this.purchaseService.getCart().subscribe({
        next: (cart) => {
          this.cart = cart;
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
          this.cart = cart;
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
          this.cart = response.cart;
          this.checkoutTokens = response.tokens;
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