import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { PurchaseService } from '../../services/purchase.service';
import { TourService } from '../../services/tour.service';
import { ProfileService } from '../../services/profile.service';
import { TourPurchaseView } from '../../models/purchase.model';

@Component({
  selector: 'app-my-tours',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './my-tours.html',
  styleUrl: './my-tours.css'
})
export class MyToursComponent implements OnInit {
  tours: TourPurchaseView[] = [];
  loading = true;
  errorMessage = '';
  startLoadingId: string | null = null;

  constructor(
    private purchaseService: PurchaseService,
    private tourService: TourService,
    private profileService: ProfileService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadMyTours();
  }

  loadMyTours(): void {
    this.loading = true;
    this.errorMessage = '';

    this.purchaseService.getPurchasedAndArchivedTours().subscribe({
      next: (tours) => {
        this.tours = tours;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load purchased tours:', err);
        this.errorMessage = 'Failed to load purchased tours.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  startTour(tour: TourPurchaseView): void {
    if (!tour) {
      return;
    }

    const touristId = localStorage.getItem('userId');
    if (!touristId) {
      this.errorMessage = 'You must be logged in to start a tour.';
      return;
    }

    this.startLoadingId = tour.id;
    this.errorMessage = '';

    this.profileService.getPosition(Number(touristId)).subscribe({
      next: (position) => {
        this.tourService.startTourExecution(touristId, tour.id, position.latitude, position.longitude)
          .subscribe({
            next: (execution) => {
              this.startLoadingId = null;
              this.router.navigate(['/active-tour', execution.id]);
            },
            error: (err) => {
              console.error('Failed to start tour execution:', err);
              this.errorMessage = 'Failed to start tour. Please try again.';
              this.startLoadingId = null;
              this.cdr.detectChanges();
            }
          });
      },
      error: () => {
        this.errorMessage = 'Please set your position in Position Simulator before starting a tour.';
        this.startLoadingId = null;
        this.cdr.detectChanges();
      }
    });
  }

  getStatusLabel(tour: TourPurchaseView): string {
    return tour.status ?? 'Unknown';
  }
}
