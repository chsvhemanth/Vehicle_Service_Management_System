import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../../services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  pendingCount = 0;
  lowStockCount = 0;
  totalInventory = 0;
  totalInvoices = 0;
  loading = true;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.adminService.getPendingAgents().subscribe({
      next: agents => { this.pendingCount = agents.length; this.loading = false; },
      error: () => { this.loading = false; }
    });

    this.adminService.getLowStockParts().subscribe({
      next: parts => this.lowStockCount = parts.length,
      error: () => {}
    });

    this.adminService.getSpareParts(0, 1).subscribe({
      next: page => this.totalInventory = page.totalElements,
      error: () => {}
    });

    this.adminService.getAllInvoices().subscribe({
      next: inv => this.totalInvoices = inv.length,
      error: () => {}
    });
  }
}
