import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    FormsModule,
    NgIf,
    NgFor,
    ReactiveFormsModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  menuAberto = false;

  vehicles: any[] = [];
  selectedVehicle: any = null;

  vinInput = new FormControl('');
  vinData: any = null;
  currentVin: string = '';
  private vinTimer: any = null;

  salesTotal: number = 0;
  connectedTotal: number = 0;
  updateTotal: number = 0;

  carImage: string = '';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadVehicles();
    
    this.vinInput.valueChanges.subscribe(vin => {
      if (vin && vin.length > 5) {
        this.onVinInput();
      }
    });
  }

  toggleMenu() {
    this.menuAberto = !this.menuAberto;
  }

  selectedVehicleId: number | null = null;

  loadVehicles() {
    this.http.get('http://localhost:3001/vehicles').subscribe({
      next: (res: any) => {
        this.vehicles = res.vehicles;

        if (this.vehicles.length > 0) {
          this.selectedVehicleId = this.vehicles[0].id;
          this.selectedVehicle = this.vehicles[0];

          // CORREÇÃO: já preencher os dados iniciais
          this.fillVehicleData(this.vehicles[0].vehicle);
        }
      },
      error: err => console.error(err)
    });
  }

  fillVehicleData(vehicleName: string) {
    const v = this.vehicles.find(x => x.vehicle === vehicleName);
    if (!v) return;

    this.salesTotal = v.volumetotal;
    this.connectedTotal = v.connected;
    this.updateTotal = v.softwareUpdates;
    this.carImage = v.img;
  }

  onVehicleChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.fillVehicleData(value);
  }

  onVinInput() {
    if (this.vinTimer) clearTimeout(this.vinTimer);

    const value = this.vinInput.value ?? '';

    if (value.trim().length === 0) {
      this.vinData = null;
      this.currentVin = '';
      return;
    }

    this.vinTimer = setTimeout(() => {
      const vin = value.trim();

      if (vin.length < 5) return;

      this.currentVin = vin;

      this.http.post('http://localhost:3001/vehicleData', { vin })
        .subscribe({
          next: (res: any) => {
            this.vinData = res;
          },
          error: () => {
            this.vinData = null;
          }
        });
    }, 700);
  }
}
