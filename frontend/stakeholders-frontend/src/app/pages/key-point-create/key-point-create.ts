import { CommonModule } from '@angular/common';
import { AfterViewInit,ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';
import { KeyPoint } from '../../models/key-point.model';
import { KeyPointService } from '../../services/key-point.service';
import { ActivatedRoute } from '@angular/router';
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'assets/marker-icon-2x.png',
  iconUrl: 'assets/marker-icon.png',
  shadowUrl: 'assets/marker-shadow.png'
});


@Component({
  selector: 'app-key-point-create',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './key-point-create.html',
  styleUrl: './key-point-create.css'
})
export class KeyPointCreateComponent implements AfterViewInit {
  private map!: L.Map;
  private marker?: L.Marker;

  keyPoint: KeyPoint = {
    tourId: '',
    name: '',
    description: '',
    imageUrl: '',
    latitude: null,
    longitude: null
  };

  message = '';
  error = '';

  constructor(private keyPointService: KeyPointService,
  private cdr: ChangeDetectorRef,
  private route: ActivatedRoute) {}

  ngAfterViewInit(): void {
    const tourId = this.route.snapshot.paramMap.get('tourId');

    if (tourId) {
      this.keyPoint.tourId = tourId;
    }

    this.initializeMap();
  }

  private initializeMap(): void {
    this.map = L.map('map').setView([45.2671, 19.8335], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.map.on('click', (event: L.LeafletMouseEvent) => {
    this.keyPoint.latitude = event.latlng.lat;
    this.keyPoint.longitude = event.latlng.lng;

    if (this.marker) {
      this.map.removeLayer(this.marker);
    }

    this.marker = L.marker([event.latlng.lat, event.latlng.lng])
      .addTo(this.map)
      .bindPopup('Selected key point')
      .openPopup();

    this.cdr.detectChanges();
  });
  }

  saveKeyPoint(): void {
    this.message = '';
    this.error = '';

    if (!this.keyPoint.tourId) {
      this.error = 'Tour ID is missing from URL.';
      return;
  }

    if (!this.keyPoint.name.trim()) {
      this.error = 'Name is required.';
      return;
    }

    if (!this.keyPoint.description.trim()) {
      this.error = 'Description is required.';
      return;
    }

    if (this.keyPoint.latitude === null || this.keyPoint.longitude === null) {
      this.error = 'Please select location on map.';
      return;
    }

    this.keyPointService.createKeyPoint(this.keyPoint).subscribe({
      next: () => {
        this.resetForm();
        this.message = 'Key point created successfully.';
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Error while creating key point.';
      }
    });
  }

  onKeyPointImageSelected(event: any): void {
  const file = event.target.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    this.keyPoint.imageUrl = reader.result as string;
  };

  reader.readAsDataURL(file);
}

  private resetForm(): void {
  const tourId = this.keyPoint.tourId;

  this.keyPoint = {
    tourId: tourId,
    name: '',
    description: '',
    imageUrl: '',
    latitude: null,
    longitude: null
  };

  if (this.marker) {
    this.map.removeLayer(this.marker);
    this.marker = undefined;
    }
  }
}
