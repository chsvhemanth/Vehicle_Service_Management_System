import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { AgentService } from '../../../services/agent.service';
import { AgentServiceRecord } from '../../../models/agent.models';

@Component({
  selector: 'app-agent-dashboard',
  templateUrl: './agent-dashboard.component.html',
  styleUrls: ['./agent-dashboard.component.css']
})
export class AgentDashboardComponent implements OnInit {
  username = this.authService.getUsername() ?? 'Agent';
  loading = true;
  pendingJobs: AgentServiceRecord[] = [];
  myServices: AgentServiceRecord[] = [];

  constructor(private authService: AuthService, private agentService: AgentService) {}

  get acceptedCount(): number { return this.myServices.filter(s => s.status?.toLowerCase() === 'accepted').length; }
  get completedCount(): number { return this.myServices.filter(s => s.status?.toLowerCase() === 'completed').length; }

  ngOnInit(): void {
    const agentId = this.authService.getUserId();
    if (agentId) {
      this.agentService.getMyServices(agentId).subscribe({
        next: s => { this.myServices = s; this.loading = false; },
        error: () => { this.loading = false; }
      });
    } else {
      this.loading = false;
    }

    this.agentService.getPendingServices().subscribe({
      next: s => this.pendingJobs = s,
      error: () => {}
    });
  }
}
