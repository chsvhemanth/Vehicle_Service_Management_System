import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoginRequest } from '../../models/auth.models';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  form: LoginRequest = { userName: '', password: '' };
  loading = false;
  errorMsg = '';
  successMsg = '';

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    const state = history.state as { successMsg?: string };
    if (state?.successMsg) {
      this.successMsg = state.successMsg;
    }
  }

  onSubmit(): void {
    if (!this.form.userName || !this.form.password) {
      this.errorMsg = 'Username and password are required.';
      return;
    }

    this.loading = true;
    this.errorMsg = '';
    this.successMsg = '';

    this.authService.login(this.form).subscribe({
      next: () => {
        this.loading = false;
        this.authService.redirectByRole();
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 401 || err.status === 403) {
          this.errorMsg = 'Invalid username or password.';
        } else if (err.status === 0) {
          this.errorMsg = 'Cannot connect to server. Make sure the backend is running.';
        } else {
          this.errorMsg = err.error?.message || 'Login failed. Please try again.';
        }
      }
    });
  }
}
