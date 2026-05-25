import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { AgentService } from '../../../services/agent.service';
import { ToastService } from '../../../services/toast.service';
import { AgentServiceRecord } from '../../../models/agent.models';

type StatusFilter = 'ALL' | 'ACCEPTED' | 'COMPLETED';

@Component({
  selector: 'app-agent-my-services',
  templateUrl: './my-services.component.html',
  styleUrls: ['./my-services.component.css']
})
export class AgentMyServicesComponent implements OnInit {
  services: AgentServiceRecord[] = [];
  loading = true;
  activeFilter: StatusFilter = 'ALL';

  readonly filters: StatusFilter[] = ['ALL', 'ACCEPTED', 'COMPLETED'];

  constructor(
    private authService: AuthService,
    private agentService: AgentService,
    private toast: ToastService
  ) {}

  ngOnInit(): void { this.load(); }

  get displayServices(): AgentServiceRecord[] {
    return this.activeFilter === 'ALL'
      ? this.services
      : this.services.filter(s => s.status?.toUpperCase() === this.activeFilter);
  }

  load(): void {
    const agentId = this.authService.getUserId();
    if (!agentId) { this.loading = false; return; }
    this.loading = true;
    this.agentService.getMyServices(agentId).subscribe({
      next: s => { this.services = s; this.loading = false; },
      error: () => { this.toast.error('Failed to load your jobs.'); this.loading = false; }
    });
  }

  setFilter(f: StatusFilter): void { this.activeFilter = f; }

  filterLabel(f: StatusFilter): string {
    const map: Record<StatusFilter, string> = { ALL: 'All', ACCEPTED: 'Accepted', COMPLETED: 'Completed' };
    return map[f];
  }

  filterCount(f: StatusFilter): number {
    return f === 'ALL'
      ? this.services.length
      : this.services.filter(s => s.status?.toUpperCase() === f).length;
  }

  statusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'accepted':  return 'accepted';
      case 'completed': return 'completed';
      default:          return '';
    }
  }

  statusLabel(status: string): string {
    const s = status?.toLowerCase();
    if (s === 'accepted')  return 'Accepted';
    if (s === 'completed') return 'Completed';
    return status;
  }

  serviceTypeLabel(type: string): string { return type?.replace(/_/g, ' ') ?? '—'; }

  trackByServiceId(index: number, s: AgentServiceRecord): number { return s.serviceId; }
  trackByFilter(index: number, f: string): string { return f; }
}
