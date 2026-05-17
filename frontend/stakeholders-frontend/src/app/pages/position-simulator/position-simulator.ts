import { Component, OnInit } from '@angular/core';
import * as L from 'leaflet';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-position-simulator',
  standalone: true,
  templateUrl: './position-simulator.html',
  styleUrls: ['./position-simulator.css']
})
export class PositionSimulatorComponent implements OnInit {

  private map: any;
  private marker: any;

  userId = Number(localStorage.getItem('userId'));

  constructor(private profileService: ProfileService) {}

  ngOnInit(): void {
    this.initMap();
    this.loadCurrentPosition();
  }

  private initMap(): void {

    this.map = L.map('map').setView([45.2671, 19.8335], 13);

    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: 'OpenStreetMap'
      }
    ).addTo(this.map);

    this.map.on('click', (e: any) => {

      const lat = e.latlng.lat;
      const lng = e.latlng.lng;

      this.setMarker(lat, lng);

      this.profileService
        .updatePosition(this.userId, lat, lng)
        .subscribe();
    });
  }

  private loadCurrentPosition(): void {

    this.profileService
      .getPosition(this.userId)
      .subscribe({
        next: (position) => {

          this.setMarker(position.latitude, position.longitude);

          this.map.setView(
            [position.latitude, position.longitude],
            13
          );
        },
        error: () => {}
      });
  }

  private setMarker(lat: number, lng: number): void {

    if (this.marker) {
      this.map.removeLayer(this.marker);
    }

    this.marker = L.marker([lat, lng]).addTo(this.map);
  }
}