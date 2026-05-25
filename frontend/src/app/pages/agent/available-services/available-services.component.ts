import { Component, OnInit } from '@angular/core';
import { AgentService } from '../../../services/agent.service';
import { ToastService } from '../../../services/toast.service';
import { AgentServiceRecord } from '../../../models/agent.models';

@Component({
  selector: 'app-available-services',
  templateUrl: './available-services.component.html',
  styleUrls: ['./available-services.component.css']
})
export class AvailableServicesComponent implements OnInit {
  services: AgentServiceRecord[] = [];
  loading = true;
  accepting = false;
  pendingAccept: AgentServiceRecord | null = null;

  constructor(private agentService: AgentService, private toast: ToastService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.agentService.getPendingServices().subscribe({
      next: s => { this.services = s; this.loading = false; },
      error: () => { this.toast.error('Failed to load available jobs.'); this.loading = false; }
    });
  }

  promptAccept(s: AgentServiceRecord): void { this.pendingAccept = s; }
  cancelAccept(): void { this.pendingAccept = null; }

  confirmAccept(): void {
    if (!this.pendingAccept) return;
    this.accepting = true;
    this.agentService.acceptService(this.pendingAccept.serviceId).subscribe({
      next: () => {
        this.toast.success('Job accepted! It has moved to My Jobs.');
        this.pendingAccept = null;
        this.accepting = false;
        this.load();
      },
      error: () => {
        this.toast.error('Could not accept the job. Please try again.');
        this.accepting = false;
      }
    });
  }

  serviceLabel(type: string): string { return type?.replace(/_/g, ' ') ?? '—'; }

  trackByServiceId(index: number, s: AgentServiceRecord): number { return s.serviceId; }
}
