import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { PurchaseService } from '../../services/purchase.service';
import { TourService } from '../../services/tour.service';
import { ProfileService } from '../../services/profile.service';
import { TourPurchaseView } from '../../models/purchase.model';
import { FormsModule } from '@angular/forms';
import { Tour } from '../../models/tour.model';
import { CreateTourRequest } from '../../models/create-tour-request.model';

@Component({
  selector: 'app-my-tours',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './my-tours.html',
  styleUrl: './my-tours.css'
})
export class MyToursComponent implements OnInit {
  tours: TourPurchaseView[] = [];
  loading = true;
  errorMessage = '';
  startLoadingId: string | null = null;

  name = '';
description = '';
difficulty: 'EASY' | 'MEDIUM' | 'HARD' = 'EASY';
tagsText = '';
price = 10;

authorId = Number(localStorage.getItem('userId')) || 0;

durations: any[] = [];
selectedTransport = 'WALKING';
durationMinutes: number | null = null;

message = '';
error = '';
authorTours: Tour[] = [];

  constructor(
    private purchaseService: PurchaseService,
    private tourService: TourService,
    private profileService: ProfileService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadMyTours();
    this.loadAuthorTours();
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


  createTour(): void {
    this.message = '';
    this.error = '';

    if (!this.name.trim() || !this.description.trim()) {
      this.error = 'Name and description are required.';
      return;
    }

    if (!this.authorId) {
      this.error = 'User is not logged in.';
        return;
    }
    
    const request: CreateTourRequest = {
      name: this.name.trim(),
      description: this.description.trim(),
      difficulty: this.difficulty,
      price: this.price,
      tags: this.tagsText
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0),
      authorId: this.authorId,
      durations: this.durations
    };

    this.tourService.createTour(request).subscribe({
      next: (createdTour) => {
        this.message = 'Tour created successfully.';
        this.error = '';

        this.loadAuthorTours();

        this.name = '';
        this.description = '';
        this.difficulty = 'EASY';
        this.tagsText = '';
        this.price = 10;

        this.cdr.detectChanges();
    },
      error: () => {
        this.message = '';
        this.error = 'Failed to create tour.';
      }
    });
  }

  loadAuthorTours(): void {
  this.tourService.getToursByAuthor(this.authorId).subscribe({
    next: (tours) => {
      this.authorTours = tours;
      this.error = '';
      this.cdr.detectChanges();
    },
    error: () => {
      this.error = 'Failed to load tours.';
      this.cdr.detectChanges();
    }
  });
}

  addKeyPoint(tourId: string | undefined): void {
  if (!tourId) {
    this.error = 'Tour ID is missing.';
    return;
  }

  this.router.navigate(['/tours', tourId, 'key-points', 'create']);
}

  publishTour(tourId: string): void {
    this.tourService.publishTour(tourId).subscribe(() => {
      this.loadAuthorTours();
    });
  }

  archiveTour(tourId: string): void {
    this.tourService.archiveTour(tourId).subscribe(() => {
      this.loadAuthorTours();
    });
  }

  addDuration(): void {
    if (!this.durationMinutes || this.durationMinutes <= 0) {
      this.error = 'Duration must be greater than 0.';
      return;
    }

    this.durations.push({
      transportType: this.selectedTransport,
      durationInMinutes: this.durationMinutes
    });

    this.durationMinutes = null;
  }

  activateTour(tourId: string): void {
    this.tourService.activateTour(tourId).subscribe({
      next: () => {
        this.message = 'Tour activated successfully.';
        this.loadAuthorTours();
      },
      error: () => {
        this.error = 'Error while activating tour.';
      }
    });
  }

  canPublish(tour: Tour): boolean {
    return tour.status === 'DRAFT'
      && !!tour.name
      && !!tour.description
      && !!tour.difficulty
      && !!tour.tags
      && tour.tags.length > 0
      && !!tour.durations
      && tour.durations.length > 0
      && tour.lengthInKm > 0;
  }
}

