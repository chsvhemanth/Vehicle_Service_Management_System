import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { CustomerService } from '../../../services/customer.service';
import { Vehicle, ServiceRecord } from '../../../models/customer.models';

@Component({
  selector: 'app-customer-dashboard',
  templateUrl: './customer-dashboard.component.html',
  styleUrls: ['./customer-dashboard.component.css']
})
export class CustomerDashboardComponent implements OnInit {
  username = this.authService.getUsername() ?? 'Customer';
  loading = true;
  vehicles: Vehicle[] = [];
  services: ServiceRecord[] = [];

  constructor(
    private authService: AuthService,
    private customerService: CustomerService
  ) {}

  get totalVehicles(): number { return this.vehicles.length; }
  get activeServices(): number {
    return this.services.filter(s => ['PENDING','ACCEPTED','IN_PROGRESS'].includes(s.status?.toUpperCase())).length;
  }
  get completedServices(): number {
    return this.services.filter(s => s.status?.toUpperCase() === 'COMPLETED').length;
  }
  get cancelledServices(): number {
    return this.services.filter(s => s.status?.toUpperCase() === 'CANCELLED').length;
  }

  ngOnInit(): void {
    this.customerService.getMyVehicles().subscribe({
      next: v => { this.vehicles = v; this.loading = false; },
      error: () => { this.loading = false; }
    });
    const userId = this.authService.getUserId();
    if (userId) {
      this.customerService.getMyServices(userId).subscribe({
        next: s => this.services = s,
        error: () => {}
      });
    }
  }
}
