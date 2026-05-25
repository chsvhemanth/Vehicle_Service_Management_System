import { Component, OnInit } from '@angular/core';
import { CustomerService } from '../../../services/customer.service';
import { ToastService } from '../../../services/toast.service';
import { Vehicle, VehicleRequest } from '../../../models/customer.models';

@Component({
  selector: 'app-vehicles',
  templateUrl: './vehicles.component.html',
  styleUrls: ['./vehicles.component.css']
})
export class VehiclesComponent implements OnInit {
  vehicles: Vehicle[] = [];
  loading = true;
  showModal = false;
  editingVehicle: Vehicle | null = null;
  saving = false;

  readonly vehicleStatuses = ['ACTIVE', 'INACTIVE', 'UNDER_REPAIR'];
  readonly currentYear = new Date().getFullYear();

  form: VehicleRequest = { vin: '', model: '', year: new Date().getFullYear(), status: 'ACTIVE' };

  constructor(private customerService: CustomerService, private toast: ToastService) {}

  ngOnInit(): void { this.loadVehicles(); }

  loadVehicles(): void {
    this.loading = true;
    this.customerService.getMyVehicles().subscribe({
      next: v => { this.vehicles = v; this.loading = false; },
      error: () => { this.toast.error('Failed to load vehicles.'); this.loading = false; }
    });
  }

  openAdd(): void {
    this.editingVehicle = null;
    this.form = { vin: '', model: '', year: this.currentYear, status: 'ACTIVE' };
    this.showModal = true;
  }

  openEdit(v: Vehicle): void {
    this.editingVehicle = v;
    this.form = { vin: v.vin, model: v.model, year: v.year, status: v.status };
    this.showModal = true;
  }

  closeModal(): void { this.showModal = false; this.editingVehicle = null; }

  save(): void {
    if (!this.form.vin.trim() || !this.form.model.trim()) return;
    this.saving = true;

    const req$ = this.editingVehicle
      ? this.customerService.updateVehicle(this.editingVehicle.vehicleId, this.form)
      : this.customerService.addVehicle(this.form);

    req$.subscribe({
      next: () => {
        this.toast.success(this.editingVehicle ? 'Vehicle updated.' : 'Vehicle registered.');
        this.saving = false; this.closeModal(); this.loadVehicles();
      },
      error: () => { this.toast.error('Operation failed. Please try again.'); this.saving = false; }
    });
  }

  delete(v: Vehicle): void {
    if (!confirm(`Remove "${v.model} (${v.vin})"? This cannot be undone.`)) return;
    this.customerService.deleteVehicle(v.vehicleId).subscribe({
      next: () => { this.toast.success(`"${v.model}" removed.`); this.loadVehicles(); },
      error: () => this.toast.error('Delete failed. Please try again.')
    });
  }

  statusClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'ACTIVE':       return 'active';
      case 'INACTIVE':     return 'inactive';
      case 'UNDER_REPAIR': return 'repair';
      default:             return '';
    }
  }

  trackByVehicleId(index: number, v: Vehicle): number { return v.vehicleId; }
  trackByStatus(index: number, s: string): string { return s; }
}
