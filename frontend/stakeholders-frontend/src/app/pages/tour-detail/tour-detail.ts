import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute,Router, RouterModule } from '@angular/router';
import { Review, CreateReviewRequest } from '../../models/review.model';
import { TourService } from '../../services/tour.service';
import { PurchaseService } from '../../services/purchase.service';
import { TourPurchaseView } from '../../models/purchase.model';
import { KeyPoint } from '../../models/key-point.model';
import { ProfileService } from '../../services/profile.service';


@Component({
  selector: 'app-tour-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './tour-detail.html',
  styleUrl: './tour-detail.css'
})
export class TourDetailComponent implements OnInit {
  tour: TourPurchaseView | null = null;
  reviews: Review[] = [];
  loading = true;
  reviewsLoading = false;
  errorMessage = '';
  cartMessage = '';
  addingToCart = false;
  previewImageIndex = 0;
  isImageLightboxOpen = false;
  reviewForm: FormGroup;
  submittingReview = false;
  readonly ratingOptions = [
    { value: 5, label: '5 - Excellent' },
    { value: 4, label: '4 - Very good' },
    { value: 3, label: '3 - Good' },
    { value: 2, label: '2 - Fair' },
    { value: 1, label: '1 - Poor' }
  ];

  constructor(
    private tourService: TourService,
    private purchaseService: PurchaseService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder,
    private router: Router,
    private profileService: ProfileService
  ) {
    this.reviewForm = this.fb.group({
      touristName: ['', Validators.required],
      rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
      comment: ['', Validators.required],
      dateVisited: ['', Validators.required],
      images: ['']
    });
  }

  ngOnInit(): void {
    const tourId = this.route.snapshot.paramMap.get('tourId');
    if (tourId) {
      this.loadTourDetail(tourId);
      this.loadReviews(tourId);
    }
  }

  loadTourDetail(tourId: string): void {
    this.purchaseService.getTourDetails(tourId).subscribe({
      next: (tour) => {
        this.tour = tour;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load tour details.';
        console.error(err);
        this.cdr.detectChanges();
      }
    });
  }

  loadReviews(tourId: string): void {
    this.reviewsLoading = true;
    this.tourService.getReviews(tourId).subscribe({
      next: (reviews) => {
        this.reviews = reviews;
        this.reviewsLoading = false;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load reviews:', err);
        this.reviewsLoading = false;
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  submitReview(): void {
    if (!this.reviewForm.valid || !this.tour || this.submittingReview) {
      return;
    }

    this.submittingReview = true;
    const tourId = this.tour.id;
    const formValue = this.reviewForm.value;

    const request: CreateReviewRequest = {
      tourId,
      touristId: 1, // TODO: Get from current user session
      touristName: formValue.touristName,
      rating: formValue.rating,
      comment: formValue.comment,
      dateVisited: formValue.dateVisited,
      images: formValue.images ? formValue.images.split(',').map((s: string) => s.trim()) : []
    };

    this.tourService.createReview(tourId, request).subscribe({
      next: (review) => {
        this.reviews.unshift(review);
        this.reviewForm.reset({ rating: 5 });
        this.submittingReview = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to submit review:', err);
        this.submittingReview = false;
        this.cdr.detectChanges();
      }
    });
  }

  addToCart(): void {
    if (!this.tour || this.addingToCart) {
      return;
    }

    this.cartMessage = '';
    this.addingToCart = true;

    try {
      this.purchaseService.addToCart(this.tour.id).subscribe({
        next: () => {
          this.cartMessage = 'Tour added to cart.';
          this.addingToCart = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.cartMessage = err?.error?.message || 'Failed to add tour to cart.';
          this.addingToCart = false;
          this.cdr.detectChanges();
        }
      });
    } catch {
      this.cartMessage = 'You must be logged in to add tours to cart.';
      this.addingToCart = false;
    }
  }

  getPreviewImages(): KeyPoint[] {
    return this.tour?.keyPoints?.filter((keyPoint) => !!keyPoint.imageUrl) ?? [];
  }

  openImageLightbox(index: number): void {
    const previewImages = this.getPreviewImages();
    if (!previewImages.length) {
      return;
    }

    this.previewImageIndex = Math.max(0, Math.min(index, previewImages.length - 1));
    this.isImageLightboxOpen = true;
  }

  closeImageLightbox(): void {
    this.isImageLightboxOpen = false;
  }

  showPreviousImage(): void {
    const previewImages = this.getPreviewImages();
    if (!previewImages.length) {
      return;
    }

    this.previewImageIndex = (this.previewImageIndex - 1 + previewImages.length) % previewImages.length;
  }

  showNextImage(): void {
    const previewImages = this.getPreviewImages();
    if (!previewImages.length) {
      return;
    }

    this.previewImageIndex = (this.previewImageIndex + 1) % previewImages.length;
  }

  getCurrentPreviewImage(): KeyPoint | undefined {
    return this.getPreviewImages()[this.previewImageIndex];
  }

  formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString();
    } catch {
      return dateString;
    }
  }

  getStarRating(rating: number): string {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  }

  getSelectedRatingLabel(): string {
    const currentRating = Number(this.reviewForm.get('rating')?.value || 5);
    return this.ratingOptions.find(option => option.value === currentRating)?.label ?? '5 - Excellent';
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  startTour(): void {
  if (!this.tour) {
    return;
  }

  const touristId = localStorage.getItem('userId');

  if (!touristId) {
    this.errorMessage = 'User is not logged in.';
    return;
  }

  const userId = Number(touristId);

  this.profileService.getPosition(userId)
    .subscribe({
      next: (position) => {
        this.tourService.startTourExecution(
          touristId,
          this.tour!.id,
          position.latitude,
          position.longitude
        ).subscribe({
          next: (execution) => {
            this.router.navigate(['/active-tour', execution.id]);
          },

          error: () => {
            this.errorMessage = 'Failed to start tour.';
            this.cdr.detectChanges();
          }
        });
      },

      error: () => {
        this.errorMessage = 'Please set your position in Position Simulator first.';
        this.cdr.detectChanges();
      }
    });
}
}
