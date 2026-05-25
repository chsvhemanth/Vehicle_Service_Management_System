import { Component } from '@angular/core';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-customer-layout',
  templateUrl: './customer-layout.component.html',
  styleUrls: ['./customer-layout.component.css']
})
export class CustomerLayoutComponent {
  username = this.authService.getUsername() ?? 'Customer';
  initial  = this.username.charAt(0).toUpperCase();

  constructor(private authService: AuthService) {}

  logout(): void { this.authService.logout(); }
}
