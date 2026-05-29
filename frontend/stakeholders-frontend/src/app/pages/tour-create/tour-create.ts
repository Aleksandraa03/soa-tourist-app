import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TourService } from '../../services/tour.service';
import { Tour } from '../../models/tour.model';
import { CreateTourRequest } from '../../models/create-tour-request.model';
import { ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tour-create',
  imports: [CommonModule, FormsModule],
  templateUrl: './tour-create.html',
  styleUrl: './tour-create.css'
})
export class TourCreateComponent implements OnInit {
  name = '';
  description = '';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' = 'EASY';
  tagsText = '';
  price = 10;

  authorId = Number(localStorage.getItem('userId')) || 0;

  durations: any[] = [];
  selectedTransport = 'WALKING';
  durationMinutes: number | null = null;

  tours: Tour[] = [];
  message = '';
  error = '';

  constructor(
  private tourService: TourService,
  private cdr: ChangeDetectorRef,
  private router: Router
) {}

  ngOnInit(): void {
    this.loadTours();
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

        this.loadTours();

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

  loadTours(): void {
  this.tourService.getToursByAuthor(this.authorId).subscribe({
    next: (tours) => {
      this.tours = tours;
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
      this.loadTours();
    });
  }

  archiveTour(tourId: string): void {
    this.tourService.archiveTour(tourId).subscribe(() => {
      this.loadTours();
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
        this.loadTours();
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