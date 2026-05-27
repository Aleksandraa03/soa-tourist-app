import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Tour } from '../../models/tour.model';
import { TourService } from '../../services/tour.service';

@Component({
  selector: 'app-tour-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './tour-list.html',
  styleUrl: './tour-list.css'
})
export class TourListComponent implements OnInit {
  tours: Tour[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    private tourService: TourService,
    private cdr: ChangeDetectorRef
  ) {
    this.loadTours();
  }

  ngOnInit(): void {
    this.loadTours();
  }

  loadTours(): void {
    this.loading = true;
    this.errorMessage = '';

    this.tourService.getPublishedTours().subscribe({
      next: (tours) => {
        this.tours = tours;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to load tours.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
