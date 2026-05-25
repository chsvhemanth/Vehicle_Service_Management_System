import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AgentService } from '../../../services/agent.service';
import { ToastService } from '../../../services/toast.service';
import { AgentServiceRecord, AgentSparePart, PartsUsed } from '../../../models/agent.models';

interface CartItem {
  part: AgentSparePart;
  quantity: number;
}

@Component({
  selector: 'app-service-detail',
  templateUrl: './service-detail.component.html',
  styleUrls: ['./service-detail.component.css']
})
export class ServiceDetailComponent implements OnInit {
  serviceId = 0;
  service: AgentServiceRecord | null = null;
  loading = true;

  // Inventory parts
  allParts: AgentSparePart[] = [];
  partsLoading = false;
  partSearch = '';
  selectedPartId: number | '' = '';
  selectedQty = 1;

  // Cart
  cart: CartItem[] = [];

  // Modal visibility
  showCompleteModal = false;
  showInvoiceModal = false;

  // Operation states
  saving = false;
  completing = false;
  generating = false;
  invoiceGenerated = false;

  constructor(
    private route: ActivatedRoute,
    private agentService: AgentService,
    private toast: ToastService
  ) {}

  get filteredParts(): AgentSparePart[] {
    const q = this.partSearch.toLowerCase();
    return q
      ? this.allParts.filter(p => p.name.toLowerCase().includes(q))
      : this.allParts;
  }

  get cartTotal(): number {
    return this.cart.reduce((sum, item) => sum + item.part.cost * item.quantity, 0);
  }

  get isEditable(): boolean {
    return this.service?.status?.toLowerCase() === 'accepted';
  }

  get isCompleted(): boolean {
    return this.service?.status?.toLowerCase() === 'completed';
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.serviceId = id;
    this.loadService(id);
    this.loadParts();
  }

  loadService(id: number): void {
    this.loading = true;
    this.agentService.getServiceById(id).subscribe({
      next: s => { this.service = s; this.loading = false; },
      error: () => { this.toast.error('Could not load service details.'); this.loading = false; }
    });
  }

  loadParts(): void {
    this.partsLoading = true;
    this.agentService.getSpareParts().subscribe({
      next: (resp: any) => {
        const parts: AgentSparePart[] = Array.isArray(resp) ? resp : (resp?.content ?? []);
        this.allParts = parts;
        this.partsLoading = false;
      },
      error: () => { this.partsLoading = false; }
    });
  }

  addToCart(): void {
    if (!this.selectedPartId) { this.toast.warning('Please select a part first.'); return; }
    if (this.selectedQty < 1) { this.toast.warning('Quantity must be at least 1.'); return; }

    const part = this.allParts.find(p => p.partId === Number(this.selectedPartId));
    if (!part) return;

    const existing = this.cart.find(c => c.part.partId === part.partId);
    if (existing) {
      this.cart = this.cart.map(c =>
        c.part.partId === part.partId
          ? { ...c, quantity: c.quantity + this.selectedQty }
          : c
      );
    } else {
      this.cart = [...this.cart, { part, quantity: this.selectedQty }];
    }

    this.selectedPartId = '';
    this.selectedQty = 1;
    this.partSearch = '';
  }

  removeFromCart(partId: number): void {
    this.cart = this.cart.filter(c => c.part.partId !== partId);
  }

  updateQty(partId: number, qty: number): void {
    if (qty < 1) { this.removeFromCart(partId); return; }
    this.cart = this.cart.map(c =>
      c.part.partId === partId ? { ...c, quantity: qty } : c
    );
  }

  saveParts(): void {
    if (this.cart.length === 0) { this.toast.warning('Add at least one part before saving.'); return; }
    this.saving = true;
    const parts: PartsUsed[] = this.cart.map(c => ({
      partId: c.part.partId,
      quantityUsed: c.quantity
    }));
    this.agentService.addParts(this.serviceId, parts).subscribe({
      next: () => {
        this.toast.success('Parts saved and deducted from inventory.');
        this.saving = false;
        this.cart = [];
        this.loadService(this.serviceId);
      },
      error: () => { this.toast.error('Failed to save parts. Please try again.'); this.saving = false; }
    });
  }

  openCompleteModal(): void  { this.showCompleteModal = true; }
  closeCompleteModal(): void { this.showCompleteModal = false; }
  openInvoiceModal(): void   { this.showInvoiceModal = true; }
  closeInvoiceModal(): void  { this.showInvoiceModal = false; }

  confirmComplete(): void {
    this.completing = true;
    this.agentService.completeService(this.serviceId).subscribe({
      next: () => {
        this.toast.success('Service marked as Completed!');
        this.showCompleteModal = false;
        this.completing = false;
        this.loadService(this.serviceId);
      },
      error: () => { this.toast.error('Could not complete the service.'); this.completing = false; }
    });
  }

  confirmGenerateInvoice(): void {
    this.generating = true;
    this.agentService.generateInvoice(this.serviceId).subscribe({
      next: () => {
        this.toast.success('Invoice generated successfully!');
        this.showInvoiceModal = false;
        this.generating = false;
        this.invoiceGenerated = true;
      },
      error: () => { this.toast.error('Invoice generation failed.'); this.generating = false; }
    });
  }

  serviceTypeLabel(type: string): string { return type?.replace(/_/g, ' ') ?? '—'; }

  trackByPartId(index: number, item: CartItem): number { return item.part.partId; }
  trackByPartListId(index: number, p: any): number { return p.partId; }
}
