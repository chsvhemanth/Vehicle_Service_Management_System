import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../../services/admin.service';
import { ToastService } from '../../../services/toast.service';
import { PendingAgent } from '../../../models/admin.models';

@Component({
  selector: 'app-approvals',
  templateUrl: './approvals.component.html',
  styleUrls: ['./approvals.component.css']
})
export class ApprovalsComponent implements OnInit {
  agents: PendingAgent[] = [];
  loading = true;
  processing: number | null = null;

  constructor(private adminService: AdminService, private toast: ToastService) {}

  ngOnInit(): void {
    this.loadAgents();
  }

  loadAgents(): void {
    this.loading = true;
    this.adminService.getPendingAgents().subscribe({
      next: data => { this.agents = data; this.loading = false; },
      error: () => {
        this.toast.error('Failed to load pending agents. Make sure the backend is running.');
        this.loading = false;
      }
    });
  }

  approve(userId: number): void {
    this.processing = userId;
    this.adminService.approveAgent(userId, true).subscribe({
      next: msg => {
        this.toast.success(msg || 'Agent approved successfully.');
        this.agents = this.agents.filter(a => a.userId !== userId);
        this.processing = null;
      },
      error: () => {
        this.toast.error('Approval failed. Please try again.');
        this.processing = null;
      }
    });
  }

  deny(userId: number): void {
    this.processing = userId;
    this.adminService.approveAgent(userId, false).subscribe({
      next: msg => {
        this.toast.warning(msg || 'Agent denied.');
        this.agents = this.agents.filter(a => a.userId !== userId);
        this.processing = null;
      },
      error: () => {
        this.toast.error('Denial failed. Please try again.');
        this.processing = null;
      }
    });
  }

  trackByUserId(index: number, agent: PendingAgent): number {
    return agent.userId;
  }
}
