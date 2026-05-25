import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SignupRequest } from '../../models/auth.models';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  selectedRole: 'CUSTOMER' | 'SERVICE_AGENT' = 'CUSTOMER';
  loading = false;
  errorMsg = '';
  agentRegistered = false;
  registeredName = '';

  form = {
    userName: '',
    password: '',
    name: '',
    contactInfo: null as number | null,
    email: '',
    specialization: ''
  };

  constructor(private authService: AuthService, private router: Router) {}

  selectRole(role: 'CUSTOMER' | 'SERVICE_AGENT'): void {
    this.selectedRole = role;
    this.errorMsg = '';
  }

  onSubmit(): void {
    this.errorMsg = '';

    if (!this.form.userName || !this.form.password || !this.form.name || !this.form.contactInfo) {
      this.errorMsg = 'Please fill in all required fields.';
      return;
    }

    if (this.form.password.length < 6) {
      this.errorMsg = 'Password must be at least 6 characters.';
      return;
    }

    if (this.selectedRole === 'CUSTOMER' && !this.form.email) {
      this.errorMsg = 'Email is required for customers.';
      return;
    }

    if (this.selectedRole === 'SERVICE_AGENT' && !this.form.specialization) {
      this.errorMsg = 'Specialization is required for service agents.';
      return;
    }

    const request: SignupRequest = {
      userName: this.form.userName,
      password: this.form.password,
      role: this.selectedRole,
      name: this.form.name,
      contactInfo: this.form.contactInfo!,
      ...(this.selectedRole === 'CUSTOMER' && { email: this.form.email }),
      ...(this.selectedRole === 'SERVICE_AGENT' && { specialization: this.form.specialization })
    };

    this.loading = true;

    this.authService.signup(request).subscribe({
      next: () => {
        this.loading = false;
        if (this.selectedRole === 'CUSTOMER') {
          this.router.navigate(['/login'], {
            state: { successMsg: 'Account created successfully! Please sign in.' }
          });
        } else {
          this.registeredName = this.form.name;
          this.agentRegistered = true;
        }
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 0) {
          this.errorMsg = 'Cannot connect to server. Make sure the backend is running.';
        } else {
          this.errorMsg = err.error?.message || 'Signup failed. Please try again.';
        }
      }
    });
  }
}
