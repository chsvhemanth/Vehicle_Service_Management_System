import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { CustomerService } from '../../../services/customer.service';
import { ToastService } from '../../../services/toast.service';
import { ServiceRecord, CustomerInvoice } from '../../../models/customer.models';

@Component({
  selector: 'app-customer-invoices',
  templateUrl: './customer-invoices.component.html',
  styleUrls: ['./customer-invoices.component.css']
})
export class CustomerInvoicesComponent implements OnInit {
  completedServices: ServiceRecord[] = [];
  loading = true;
  selectedInvoice: CustomerInvoice | null = null;
  invoiceLoading = false;
  activeServiceId: number | null = null;

  constructor(
    private authService: AuthService,
    private customerService: CustomerService,
    private toast: ToastService
  ) {}

  ngOnInit(): void { this.loadInvoices(); }

  loadInvoices(): void {
    const userId = this.authService.getUserId();
    if (!userId) { this.loading = false; return; }
    this.loading = true;
    this.customerService.getMyServices(userId).subscribe({
      next: services => {
        this.completedServices = services.filter(s => s.status?.toUpperCase() === 'COMPLETED');
        this.loading = false;
      },
      error: () => {
        this.toast.error('Failed to load invoice history.');
        this.loading = false;
      }
    });
  }

  viewInvoice(s: ServiceRecord): void {
    this.activeServiceId = s.serviceId;
    this.selectedInvoice = null;
    this.invoiceLoading = true;

    this.customerService.getInvoicesByService(s.serviceId).subscribe({
      next: invoices => {
        if (invoices.length > 0) {
          this.selectedInvoice = invoices[0];
        } else {
          this.toast.warning('No invoice generated for this service yet.');
          this.activeServiceId = null;
        }
        this.invoiceLoading = false;
      },
      error: () => {
        this.toast.error('Failed to load invoice.');
        this.invoiceLoading = false;
        this.activeServiceId = null;
      }
    });
  }

  closeInvoice(): void { this.selectedInvoice = null; this.activeServiceId = null; }

  paymentClass(status: string): string {
    return status?.toUpperCase() === 'PAID' ? 'paid' : 'unpaid';
  }

  trackByServiceId(index: number, s: ServiceRecord): number { return s.serviceId; }
}
