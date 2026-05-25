import { Component } from '@angular/core';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-agent-layout',
  templateUrl: './agent-layout.component.html',
  styleUrls: ['./agent-layout.component.css']
})
export class AgentLayoutComponent {
  username = this.authService.getUsername() ?? 'Agent';
  initial  = this.username.charAt(0).toUpperCase();

  constructor(private authService: AuthService) {}

  logout(): void { this.authService.logout(); }
}
