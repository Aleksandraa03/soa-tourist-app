import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Tour } from '../../models/tour.model';
import { Review, CreateReviewRequest } from '../../models/review.model';
import { TourService } from '../../services/tour.service';

@Component({
  selector: 'app-tour-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './tour-detail.html',
  styleUrl: './tour-detail.css'
})
export class TourDetailComponent implements OnInit {
  tour: Tour | null = null;
  reviews: Review[] = [];
  loading = true;
  reviewsLoading = false;
  errorMessage = '';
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
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder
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
    this.tourService.getPublishedTourById(tourId).subscribe({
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
}
