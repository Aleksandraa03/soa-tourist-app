import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TourService } from '../../services/tour.service';
import { ProfileService } from '../../services/profile.service';
import * as L from 'leaflet';
import { KeyPoint } from '../../models/key-point.model';
import { KeyPointService } from '../../services/key-point.service';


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
  map: any;
  keyPointMarkers: any[] = [];
  keyPoints: KeyPoint[] = [];
  currentPositionMarker: any;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tourService: TourService,
    private cdr: ChangeDetectorRef,
    private profileService: ProfileService,
    private keyPointService: KeyPointService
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

      this.loadTourKeyPoints();

      this.cdr.detectChanges();
    },
      error: (err) => {
        console.log(err);
        this.error = 'Failed to load execution.';
        this.cdr.detectChanges();
      }
    });
}

 loadTourKeyPoints(): void {
  if (!this.execution?.tourId) {
    return;
  }

  this.keyPointService.getKeyPointsByTourId(this.execution.tourId).subscribe({
    next: (keyPoints) => {
      console.log('KEY POINTS:', keyPoints);

      this.keyPoints = keyPoints;
      this.initOrRefreshMap();
      this.cdr.detectChanges();
    },
    error: () => {
      this.error = 'Failed to load tour key points.';
      this.cdr.detectChanges();
    }
  });
}

initOrRefreshMap(): void {
  if (!this.keyPoints || this.keyPoints.length === 0) {
    return;
  }

  const firstPoint = this.keyPoints.find(
    kp => kp.latitude !== null && kp.longitude !== null
  );

  if (!firstPoint) {
    return;
  }

  if (!this.map) {
  this.map = L.map('activeTourMap').setView(
    [firstPoint.latitude!, firstPoint.longitude!],
    14
  );

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: 'OpenStreetMap'
  }).addTo(this.map);

  setTimeout(() => {
    this.map.invalidateSize();
  }, 0);
}

  this.keyPointMarkers.forEach(marker => {
    this.map.removeLayer(marker);
  });

  this.keyPointMarkers = [];

  this.keyPoints.forEach((keyPoint) => {
    if (keyPoint.latitude === null || keyPoint.longitude === null) {
      return;
    }

    this.addCurrentPositionMarker();

    const completed = this.isKeyPointCompleted(keyPoint.id);

    const marker = L.circleMarker([keyPoint.latitude, keyPoint.longitude], {
      radius: 10,
      color: completed ? 'green' : 'blue',
      fillColor: completed ? 'green' : 'blue',
      fillOpacity: 0.8
    })
      .addTo(this.map)
      .bindPopup(`${keyPoint.order}. ${keyPoint.name}`);

    this.keyPointMarkers.push(marker);
  });
}
addCurrentPositionMarker(): void {

  if (
    this.execution?.currentLatitude == null ||
    this.execution?.currentLongitude == null
  ) {
    return;
  }

  if (this.currentPositionMarker) {
    this.map.removeLayer(this.currentPositionMarker);
  }

const touristIcon = L.divIcon({
  className: '',
  html: `
    <div style="
      width: 60px;
      height: 60px;
      background: rgba(255, 0, 0, 0.25);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
    ">
      <div style="
        width: 24px;
        height: 24px;
        background: red;
        border-radius: 50%;
        border: 4px solid white;
        box-shadow: 0 0 18px red;
      "></div>
    </div>
  `,
  iconSize: [60, 60],
  iconAnchor: [30, 30]
});

  this.currentPositionMarker = L.marker(
    [
      this.execution.currentLatitude,
      this.execution.currentLongitude
    ],
    {
      icon: touristIcon
    }
  )
    .addTo(this.map)
    .bindPopup('Current tourist position');
}

isKeyPointCompleted(keyPointId: string | undefined): boolean {
  if (!keyPointId || !this.execution?.completedKeyPoints) {
    return false;
  }

  return this.execution.completedKeyPoints.some((completed: any) =>
    completed.keyPointId === keyPointId ||
    completed.key_point_id === keyPointId ||
    completed.id === keyPointId
  );
}

  checkKeyPoint(): void {
  const userId = Number(localStorage.getItem('userId'));

  this.profileService.getPosition(userId).subscribe({
    next: (position) => {
      this.tourService.checkKeyPointReached(
        this.executionId,
        position.latitude,
        position.longitude
      ).subscribe({
        next: (response) => {
          if (response.reached) {
            this.message = `Key point reached: ${response.key_point_name}`;
          } else {
            this.message = 'Checking location...';
          }

          this.loadExecution();
          this.cdr.detectChanges();
        },
        error: () => {
          this.error = 'Failed to check key point.';
          this.cdr.detectChanges();
        }
      });
    },
    error: () => {
      this.error = 'Failed to load current position from simulator.';
      this.cdr.detectChanges();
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

    canCompleteTour(): boolean {

  const totalKeyPoints = this.keyPoints?.length || 0;

  const completedKeyPoints =
    this.execution?.completedKeyPoints?.length || 0;

  return totalKeyPoints > 0
    && completedKeyPoints === totalKeyPoints;
}
}