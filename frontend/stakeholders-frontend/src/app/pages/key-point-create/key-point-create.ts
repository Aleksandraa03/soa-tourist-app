import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectorRef, Component } from '@angular/core';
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
  private selectedMarker?: L.Marker;
  private markers: L.Marker[] = [];
  private routeLine?: L.Polyline;

  keyPoints: KeyPoint[] = [];

  keyPoint: KeyPoint = {
    tourId: '',
    name: '',
    description: '',
    imageUrl: '',
    latitude: null,
    longitude: null,
    order: 1
  };

  editingKeyPointId: string | null = null;

  message = '';
  error = '';

  constructor(
    private keyPointService: KeyPointService,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute
  ) {}

  ngAfterViewInit(): void {
    const tourId = this.route.snapshot.paramMap.get('tourId');

    if (tourId) {
      this.keyPoint.tourId = tourId;
    }

    this.initializeMap();
    this.loadKeyPoints();
  }

  private initializeMap(): void {
    this.map = L.map('map').setView([45.2671, 19.8335], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.map.on('click', (event: L.LeafletMouseEvent) => {
      this.keyPoint.latitude = event.latlng.lat;
      this.keyPoint.longitude = event.latlng.lng;

      if (this.selectedMarker) {
        this.map.removeLayer(this.selectedMarker);
      }

      this.selectedMarker = L.marker([event.latlng.lat, event.latlng.lng])
        .addTo(this.map)
        .bindPopup('Selected key point')
        .openPopup();

      this.cdr.detectChanges();
    });
  }

  loadKeyPoints(): void {
    if (!this.keyPoint.tourId) {
      return;
    }

    this.keyPointService.getKeyPointsByTourId(this.keyPoint.tourId).subscribe({
      next: (data) => {
        this.keyPoints = data
          .sort((a, b) => a.order - b.order)
          .map((point, index) => ({
            ...point,
            order: index + 1
          }));

        this.keyPoint.order = this.keyPoints.length + 1;

        this.drawKeyPointsOnMap();
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load key points.';
        this.cdr.detectChanges();
      }
    });
  }

  private drawKeyPointsOnMap(): void {
    this.clearRouteFromMap();

    const coordinates: L.LatLngExpression[] = [];

    this.keyPoints.forEach((keyPoint) => {
      if (keyPoint.latitude === null || keyPoint.longitude === null) {
        return;
      }

      const marker = L.marker([keyPoint.latitude, keyPoint.longitude])
        .addTo(this.map)
        .bindPopup(`
          <b>${keyPoint.order}. ${keyPoint.name}</b><br>
          ${keyPoint.description}
        `);

      marker.on('click', () => {
        this.startEdit(keyPoint);
      });

      this.markers.push(marker);
      coordinates.push([keyPoint.latitude, keyPoint.longitude]);
    });

    if (coordinates.length >= 2) {

      this.routeLine = L.polyline(coordinates).addTo(this.map);

      this.map.fitBounds(this.routeLine.getBounds(), {
        padding: [40, 40]
    });
}
  }

  private clearRouteFromMap(): void {
    this.markers.forEach(marker => {
      this.map.removeLayer(marker);
    });

    this.markers = [];

    if (this.routeLine) {
      this.map.removeLayer(this.routeLine);
      this.routeLine = undefined;
    }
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

    if (!this.editingKeyPointId) {
      this.keyPoint.order = this.keyPoints.length + 1;
    }

    if (this.editingKeyPointId) {
      this.keyPointService.updateKeyPoint(this.editingKeyPointId, this.keyPoint).subscribe({
        next: () => {
          this.message = 'Key point updated successfully.';
          this.resetForm();
          this.loadKeyPoints();
        },
        error: () => {
          this.error = 'Error while updating key point.';
        }
      });
    } else {
      this.keyPointService.createKeyPoint(this.keyPoint).subscribe({
        next: () => {
          this.message = 'Key point created successfully.';
          this.resetForm();
          this.loadKeyPoints();
        },
        error: () => {
          this.error = 'Error while creating key point.';
        }
      });
    }
  }

  startEdit(keyPoint: KeyPoint): void {
    this.editingKeyPointId = keyPoint.id ?? null;

    this.keyPoint = {
      id: keyPoint.id,
      tourId: keyPoint.tourId,
      name: keyPoint.name,
      description: keyPoint.description,
      imageUrl: keyPoint.imageUrl,
      latitude: keyPoint.latitude,
      longitude: keyPoint.longitude,
      order: keyPoint.order
    };

    if (this.selectedMarker) {
      this.map.removeLayer(this.selectedMarker);
    }

    if (keyPoint.latitude !== null && keyPoint.longitude !== null) {
      this.selectedMarker = L.marker([keyPoint.latitude, keyPoint.longitude])
        .addTo(this.map)
        .bindPopup('Editing key point')
        .openPopup();

      this.map.setView([keyPoint.latitude, keyPoint.longitude], 14);
    }

    this.cdr.detectChanges();
  }

  deleteKeyPoint(keyPoint: KeyPoint): void {
    if (!keyPoint.id) {
      this.error = 'Key point ID is missing.';
      return;
    }

    const confirmed = confirm('Are you sure you want to delete this key point?');

    if (!confirmed) {
      return;
    }

    this.keyPointService.deleteKeyPoint(keyPoint.id).subscribe({
      next: () => {
        this.message = 'Key point deleted successfully.';
        this.resetForm();
        this.loadKeyPoints();
      },
      error: () => {
        this.error = 'Error while deleting key point.';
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

  cancelEdit(): void {
    this.resetForm();
  }

  private resetForm(): void {
    const tourId = this.keyPoint.tourId;

    this.editingKeyPointId = null;

    this.keyPoint = {
      tourId: tourId,
      name: '',
      description: '',
      imageUrl: '',
      latitude: null,
      longitude: null,
      order: this.keyPoints.length + 1
    };

    if (this.selectedMarker) {
      this.map.removeLayer(this.selectedMarker);
      this.selectedMarker = undefined;
    }

    this.cdr.detectChanges();
  }
}