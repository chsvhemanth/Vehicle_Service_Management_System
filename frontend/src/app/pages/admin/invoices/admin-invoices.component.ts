import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../../services/admin.service';
import { ToastService } from '../../../services/toast.service';
import { Invoice } from '../../../models/admin.models';

type StatusFilter = 'ALL' | 'PAID' | 'UNPAID' | 'PENDING';

@Component({
  selector: 'app-admin-invoices',
  templateUrl: './admin-invoices.component.html',
  styleUrls: ['./admin-invoices.component.css']
})
export class AdminInvoicesComponent implements OnInit {
  invoices: Invoice[] = [];
  loading = true;
  activeFilter: StatusFilter = 'ALL';
  selectedInvoice: Invoice | null = null;
  detailLoading = false;
  updatingStatus = false;

  readonly filters: StatusFilter[] = ['ALL', 'PAID', 'UNPAID', 'PENDING'];

  constructor(private adminService: AdminService, private toast: ToastService) {}

  ngOnInit(): void {
    this.loadInvoices();
  }

  loadInvoices(filter: StatusFilter = 'ALL'): void {
    this.loading = true;
    this.activeFilter = filter;

    const req$ = filter === 'ALL'
      ? this.adminService.getAllInvoices()
      : this.adminService.getInvoicesByStatus(filter);

    req$.subscribe({
      next: data => { this.invoices = data; this.loading = false; },
      error: () => {
        this.toast.error('Failed to load invoices. Make sure the invoice service is running.');
        this.loading = false;
      }
    });
  }

  viewDetails(invoice: Invoice): void {
    this.selectedInvoice = null;
    this.detailLoading = true;
    this.adminService.getInvoiceById(invoice.invoiceId).subscribe({
      next: full => { this.selectedInvoice = full; this.detailLoading = false; },
      error: () => { this.selectedInvoice = invoice; this.detailLoading = false; }
    });
  }

  closeDetail(): void {
    this.selectedInvoice = null;
  }

  openAndMarkPaid(invoice: Invoice): void {
    this.detailLoading = true;
    this.selectedInvoice = null;
    this.adminService.getInvoiceById(invoice.invoiceId).subscribe({
      next: full => {
        this.selectedInvoice = full;
        this.detailLoading = false;
        this.updateStatus(full.invoiceId, 'PAID');
      },
      error: () => {
        this.updateStatus(invoice.invoiceId, 'PAID');
        this.detailLoading = false;
      }
    });
  }

  updateStatus(invoiceId: number, status: string): void {
    this.updatingStatus = true;
    this.adminService.updateInvoiceStatus(invoiceId, status).subscribe({
      next: updated => {
        this.toast.success(`Invoice #${invoiceId} marked as ${status}.`);
        this.updatingStatus = false;
        this.selectedInvoice = updated;
        this.loadInvoices(this.activeFilter);
      },
      error: () => {
        this.toast.error('Failed to update payment status.');
        this.updatingStatus = false;
      }
    });
  }

  statusClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'PAID':    return 'paid';
      case 'UNPAID':  return 'unpaid';
      case 'PENDING': return 'pending';
      default:        return '';
    }
  }

  trackByInvoiceId(index: number, inv: Invoice): number { return inv.invoiceId; }
  trackByFilter(index: number, f: string): string { return f; }
}
