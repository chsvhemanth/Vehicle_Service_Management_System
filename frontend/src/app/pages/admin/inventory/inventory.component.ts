import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminService } from '../../../services/admin.service';
import { ToastService } from '../../../services/toast.service';
import { SparePart, SparePartRequest } from '../../../models/admin.models';

type StockFilter = 'ALL' | 'LOW_STOCK' | 'IN_STOCK';

@Component({
  selector: 'app-inventory',
  templateUrl: './inventory.component.html',
  styleUrls: ['./inventory.component.css']
})
export class InventoryComponent implements OnInit {
  allParts: SparePart[] = [];
  lowStockParts: SparePart[] = [];
  loading = true;
  activeFilter: StockFilter = 'ALL';

  // Pagination
  currentPage = 0;
  totalPages = 0;
  totalElements = 0;
  pageSize = 10;

  // Add / Edit modal
  showModal = false;
  editingPart: SparePart | null = null;
  saving = false;
  form: SparePartRequest = { name: '', quantityAvailable: 0, reorderLevel: 5, cost: 0 };

  // Reorder modal
  reorderPart: SparePart | null = null;
  reorderAmount = 0;
  reordering = false;

  constructor(private adminService: AdminService, private toast: ToastService) {}

  get displayParts(): SparePart[] {
    switch (this.activeFilter) {
      case 'LOW_STOCK': return this.lowStockParts;
      case 'IN_STOCK':  return this.allParts.filter(p => p.quantityAvailable > p.reorderLevel);
      default:          return this.allParts;
    }
  }

  get lowStockCount(): number { return this.lowStockParts.length; }

  ngOnInit(): void {
    this.loadParts();
    this.loadLowStock();
  }

  setFilter(f: StockFilter): void {
    this.activeFilter = f;
    if (f === 'ALL') this.loadParts(0);
  }

  loadParts(page = 0): void {
    this.loading = true;
    this.adminService.getSpareParts(page, this.pageSize).subscribe({
      next: data => {
        this.allParts = data.content;
        this.currentPage = data.number;
        this.totalPages = data.totalPages;
        this.totalElements = data.totalElements;
        this.loading = false;
      },
      error: () => {
        this.toast.error('Failed to load inventory. Make sure backend is running.');
        this.loading = false;
      }
    });
  }

  loadLowStock(): void {
    this.adminService.getLowStockParts().subscribe({
      next: data => this.lowStockParts = data,
      error: () => {}
    });
  }

  openAdd(): void {
    this.editingPart = null;
    this.form = { name: '', quantityAvailable: 0, reorderLevel: 5, cost: 0 };
    this.showModal = true;
  }

  openEdit(part: SparePart): void {
    this.editingPart = part;
    this.form = { name: part.name, quantityAvailable: part.quantityAvailable, reorderLevel: part.reorderLevel, cost: part.cost };
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingPart = null;
  }

  save(): void {
    if (!this.form.name.trim()) return;
    this.saving = true;

    const req$: Observable<unknown> = this.editingPart
      ? this.adminService.updateSparePart(this.editingPart.partId, this.form)
      : this.adminService.addSparePart(this.form);

    req$.subscribe({
      next: () => {
        this.toast.success(this.editingPart ? 'Part updated successfully.' : 'Part added successfully.');
        this.saving = false;
        this.closeModal();
        this.loadParts(this.currentPage);
        this.loadLowStock();
      },
      error: () => {
        this.toast.error('Operation failed. Please try again.');
        this.saving = false;
      }
    });
  }

  delete(part: SparePart): void {
    if (!confirm(`Delete "${part.name}"? This cannot be undone.`)) return;
    this.adminService.deleteSparePart(part.partId).subscribe({
      next: () => {
        this.toast.success(`"${part.name}" deleted.`);
        this.loadParts(this.currentPage);
        this.loadLowStock();
      },
      error: () => this.toast.error('Delete failed. Please try again.')
    });
  }

  openReorder(part: SparePart): void {
    this.reorderPart = part;
    this.reorderAmount = Math.max(part.reorderLevel - part.quantityAvailable + 10, 10);
  }

  closeReorder(): void {
    this.reorderPart = null;
    this.reorderAmount = 0;
  }

  decrementReorder(): void { this.reorderAmount = Math.max(1, this.reorderAmount - 1); }
  incrementReorder(): void { this.reorderAmount++; }

  confirmReorder(): void {
    if (!this.reorderPart || this.reorderAmount <= 0) {
      this.toast.error('Please enter a valid quantity.');
      return;
    }
    this.reordering = true;
    this.adminService.reorderStock(this.reorderPart.partId, this.reorderAmount).subscribe({
      next: () => {
        this.toast.success(`Restocked "${this.reorderPart!.name}" with ${this.reorderAmount} units.`);
        this.reordering = false;
        this.closeReorder();
        this.loadParts(this.currentPage);
        this.loadLowStock();
      },
      error: () => {
        this.toast.error('Reorder failed. Please try again.');
        this.reordering = false;
      }
    });
  }

  prevPage(): void { if (this.currentPage > 0) this.loadParts(this.currentPage - 1); }
  nextPage(): void { if (this.currentPage < this.totalPages - 1) this.loadParts(this.currentPage + 1); }

  pages(): number[] { return Array.from({ length: this.totalPages }, (_, i) => i); }

  trackByPartId(index: number, part: SparePart): number { return part.partId; }
  trackByNum(index: number, p: number): number { return p; }
}
