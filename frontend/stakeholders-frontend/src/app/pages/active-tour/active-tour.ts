import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TourService } from '../../services/tour.service';

@Component({
  selector: 'app-active-tour',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './active-tour.html',
  styleUrl: './active-tour.css'
})
export class ActiveTourComponent implements OnInit, OnDestroy {

  execution: any;
  executionId = '';

  intervalId: any;

  message = '';
  error = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tourService: TourService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('executionId');

    if (!id) {
      return;
    }

    this.executionId = id;

    this.loadExecution();

    this.intervalId = setInterval(() => {
      this.checkKeyPoint();
    }, 10000);
  }

  ngOnDestroy(): void {

    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  loadExecution(): void {
  this.tourService.getTourExecution(this.executionId)
    .subscribe({
      next: (execution) => {
        console.log(execution);
        this.execution = execution;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err);
        this.error = 'Failed to load execution.';
        this.cdr.detectChanges();
      }
    });
}

  checkKeyPoint(): void {

  const latitude = 45.2672;
  const longitude = 19.8336;

  this.tourService.checkKeyPointReached(
    this.executionId,
    latitude,
    longitude
  ).subscribe({

    next: (response) => {

      if (response.reached) {
        this.message = 'Key point reached!';
      } else {
        this.message = 'Checking location...';
      }

      this.loadExecution();
      this.cdr.detectChanges();
    },

    error: () => {
      this.error = 'Failed to check key point.';
    }
  });
}

  completeTour(): void {

  this.tourService.completeTourExecution(this.executionId)
    .subscribe({

      next: (response) => {

        console.log('COMPLETE RESPONSE:', response);

        clearInterval(this.intervalId);

        this.execution = response;

        this.message = 'Tour completed successfully.';

        this.cdr.detectChanges();

        setTimeout(() => {
          this.router.navigate(['/tours-list']);
        }, 1000);
      },

      error: (err) => {

        console.log('COMPLETE ERROR:', err);

        this.error = 'Failed to complete tour.';

        this.cdr.detectChanges();
      }
    });
}

abandonTour(): void {

  this.tourService.abandonTourExecution(this.executionId)
    .subscribe({

      next: (response) => {

        console.log('ABANDON RESPONSE:', response);

        clearInterval(this.intervalId);

        this.execution = response;

        this.message = 'Tour abandoned successfully.';

        this.cdr.detectChanges();

        setTimeout(() => {
          this.router.navigate(['/tours-list']);
        }, 1000);
      },

      error: (err) => {

        console.log('ABANDON ERROR:', err);

        this.error = 'Failed to abandon tour.';

        this.cdr.detectChanges();
      }
    });
}

formatDate(value: string | null | undefined): string {
  if (!value) {
    return '-';
  }

  return new Date(value).toLocaleString('sr-RS', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}
}