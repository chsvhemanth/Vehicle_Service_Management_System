import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { CustomerService } from '../../../services/customer.service';
import { ToastService } from '../../../services/toast.service';
import { Vehicle, ServiceRecord, ServiceRequest, CustomerInvoice } from '../../../models/customer.models';

type StatusFilter = 'ALL' | 'PENDING' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface ServiceTypeOption {
  value: string;
  label: string;
  desc: string;
}

@Component({
  selector: 'app-customer-services',
  templateUrl: './customer-services.component.html',
  styleUrls: ['./customer-services.component.css']
})
export class CustomerServicesComponent implements OnInit {
  services: ServiceRecord[] = [];
  vehicles: Vehicle[] = [];
  loading = true;
  activeFilter: StatusFilter = 'ALL';
  booking = false;

  bookForm: ServiceRequest = { vehicleId: 0, serviceType: '', scheduledDate: '' };

  // Invoice modal
  invoiceService: ServiceRecord | null = null;
  invoiceData: CustomerInvoice | null = null;
  invoiceLoading = false;

  readonly serviceTypeOptions: ServiceTypeOption[] = [
    { value: 'OIL_CHANGE',          label: 'Oil Change',          desc: 'Engine oil & filter replacement'   },
    { value: 'TYRE_ROTATION',       label: 'Tyre Rotation',       desc: 'Balanced wear across all tyres'    },
    { value: 'BRAKE_SERVICE',       label: 'Brake Service',       desc: 'Pads, discs & brake fluid check'   },
    { value: 'BATTERY_REPLACEMENT', label: 'Battery Replacement', desc: 'Battery test, charge or replace'   },
    { value: 'ENGINE_CHECK',        label: 'Engine Check',        desc: 'Full engine diagnostic scan'       },
    { value: 'FULL_SERVICE',        label: 'Full Service',        desc: 'Complete inspection & maintenance' },
    { value: 'AC_SERVICE',          label: 'AC Service',          desc: 'Air conditioning clean & regas'    },
    { value: 'BODY_REPAIR',         label: 'Body Repair',         desc: 'Dents, paint & bodywork'           },
    { value: 'WHEEL_ALIGNMENT',     label: 'Wheel Alignment',     desc: 'Correct wheel angles for handling' },
  ];

  readonly filters: StatusFilter[] = ['ALL', 'PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
  readonly today = new Date().toISOString().split('T')[0];

  constructor(
    private authService: AuthService,
    private customerService: CustomerService,
    private toast: ToastService
  ) {}

  get displayServices(): ServiceRecord[] {
    return this.activeFilter === 'ALL'
      ? this.services
      : this.services.filter(s => s.status?.toUpperCase() === this.activeFilter);
  }

  get selectedVehicle(): Vehicle | undefined {
    return this.vehicles.find(v => v.vehicleId == this.bookForm.vehicleId);
  }

  get selectedServiceType(): ServiceTypeOption | undefined {
    return this.serviceTypeOptions.find(t => t.value === this.bookForm.serviceType);
  }

  get bookingReady(): boolean {
    return !!this.bookForm.vehicleId && !!this.bookForm.serviceType && !!this.bookForm.scheduledDate;
  }

  ngOnInit(): void {
    this.loadServices();
    this.customerService.getMyVehicles().subscribe({
      next: v => this.vehicles = v,
      error: () => {}
    });
  }

  loadServices(): void {
    const userId = this.authService.getUserId();
    if (!userId) { this.loading = false; return; }
    this.loading = true;
    this.customerService.getMyServices(userId).subscribe({
      next: s => { this.services = s; this.loading = false; },
      error: () => { this.toast.error('Failed to load services.'); this.loading = false; }
    });
  }

  setFilter(f: StatusFilter): void { this.activeFilter = f; }

  selectVehicle(v: Vehicle): void { this.bookForm = { ...this.bookForm, vehicleId: v.vehicleId }; }

  selectServiceType(t: ServiceTypeOption): void { this.bookForm = { ...this.bookForm, serviceType: t.value }; }

  resetForm(): void { this.bookForm = { vehicleId: 0, serviceType: '', scheduledDate: '' }; }

  confirmBook(): void {
    if (!this.bookingReady) { this.toast.error('Please complete all three steps before confirming.'); return; }
    this.booking = true;
    this.customerService.bookService(this.bookForm).subscribe({
      next: () => {
        this.toast.success('Service booked successfully!');
        this.booking = false; this.resetForm(); this.loadServices();
      },
      error: () => { this.toast.error('Booking failed. Please try again.'); this.booking = false; }
    });
  }

  cancel(s: ServiceRecord): void {
    if (!confirm(`Cancel "${s.serviceType.replace(/_/g, ' ')}" scheduled on ${s.scheduledDate}?`)) return;
    this.customerService.cancelService(s.serviceId).subscribe({
      next: () => { this.toast.success('Service cancelled.'); this.loadServices(); },
      error: () => this.toast.error('Cancellation failed. Please try again.')
    });
  }

  viewInvoice(s: ServiceRecord): void {
    this.invoiceService = s;
    this.invoiceData = null;
    this.invoiceLoading = true;
    this.customerService.getInvoicesByService(s.serviceId).subscribe({
      next: invoices => {
        if (invoices.length > 0) {
          this.invoiceData = invoices[0];
        } else {
          this.toast.warning('No invoice found for this service yet.');
          this.invoiceService = null;
        }
        this.invoiceLoading = false;
      },
      error: () => {
        this.toast.error('Failed to load invoice.');
        this.invoiceLoading = false;
        this.invoiceService = null;
      }
    });
  }

  closeInvoice(): void { this.invoiceService = null; this.invoiceData = null; }

  statusClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'PENDING':     return 'pending';
      case 'ACCEPTED':    return 'accepted';
      case 'IN_PROGRESS': return 'inprogress';
      case 'COMPLETED':   return 'completed';
      case 'CANCELLED':   return 'cancelled';
      default:            return '';
    }
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'Pending', ACCEPTED: 'Accepted',
      IN_PROGRESS: 'In Progress', COMPLETED: 'Completed', CANCELLED: 'Cancelled'
    };
    return map[status?.toUpperCase()] ?? status;
  }

  filterLabel(f: StatusFilter): string {
    const map: Record<StatusFilter, string> = {
      ALL: 'All', PENDING: 'Pending', ACCEPTED: 'Accepted',
      IN_PROGRESS: 'In Progress', COMPLETED: 'Completed', CANCELLED: 'Cancelled'
    };
    return map[f];
  }

  filterCount(f: StatusFilter): number {
    return f === 'ALL'
      ? this.services.length
      : this.services.filter(s => s.status?.toUpperCase() === f).length;
  }

  serviceTypeLabel(type: string): string { return type?.replace(/_/g, ' ') ?? type; }

  trackByServiceId(index: number, s: ServiceRecord): number { return s.serviceId; }
  trackByVehicleId(index: number, v: Vehicle): number { return v.vehicleId; }
  trackByValue(index: number, t: ServiceTypeOption): string { return t.value; }
  trackByFilter(index: number, f: string): string { return f; }
}
