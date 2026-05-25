import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { LoginRequest, LoginResponse, SignupRequest } from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = 'http://localhost:8000';

  constructor(private http: HttpClient, private router: Router) {}

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.base}/auth/login`, request).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('role', response.role);
        localStorage.setItem('status', response.status);
        try {
          const payload = JSON.parse(atob(response.token.split('.')[1]));
          if (payload.userId) localStorage.setItem('userId', String(payload.userId));
          if (payload.sub)    localStorage.setItem('username', payload.sub);
        } catch { /* ignore decode errors */ }
      })
    );
  }

  signup(request: SignupRequest): Observable<string> {
    return this.http.post(`${this.base}/auth/signup`, request, { responseType: 'text' });
  }

  logout(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  getToken(): string | null   { return localStorage.getItem('token'); }
  getRole(): string | null    { return localStorage.getItem('role'); }
  getStatus(): string | null  { return localStorage.getItem('status'); }
  getUsername(): string | null { return localStorage.getItem('username'); }

  getUserId(): number | null {
    const id = localStorage.getItem('userId');
    return id ? Number(id) : null;
  }

  isLoggedIn(): boolean { return !!localStorage.getItem('token'); }

  redirectByRole(): void {
    const role = this.getRole();
    if (role === 'ADMIN')         this.router.navigate(['/admin/dashboard']);
    else if (role === 'CUSTOMER') this.router.navigate(['/customer/dashboard']);
    else if (role === 'SERVICE_AGENT') this.router.navigate(['/agent/dashboard']);
    else this.router.navigate(['/login']);
  }
}
