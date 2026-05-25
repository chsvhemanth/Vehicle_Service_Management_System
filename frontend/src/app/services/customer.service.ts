import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Vehicle, VehicleRequest,
  ServiceRecord, ServiceRequest,
  CustomerInvoice
} from '../models/customer.models';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private base = 'http://localhost:8000';

  constructor(private http: HttpClient) {}

  // ── Vehicles ─────────────────────────────────────────────────────────
  getMyVehicles(): Observable<Vehicle[]> {
    return this.http.get<Vehicle[]>(`${this.base}/api/vehicles/customer`);
  }

  addVehicle(req: VehicleRequest): Observable<Vehicle> {
    return this.http.post<Vehicle>(`${this.base}/api/vehicles/new`, req);
  }

  updateVehicle(id: number, req: VehicleRequest): Observable<Vehicle> {
    return this.http.put<Vehicle>(`${this.base}/api/vehicles/customer/${id}`, req);
  }

  deleteVehicle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/api/vehicles/customer/${id}`);
  }

  // ── Service Records ───────────────────────────────────────────────────
  getMyServices(customerId: number): Observable<ServiceRecord[]> {
    return this.http.get<ServiceRecord[]>(`${this.base}/api/serviceRecord/customer/${customerId}`);
  }

  bookService(req: ServiceRequest): Observable<unknown> {
    return this.http.post<unknown>(`${this.base}/api/serviceRecord`, req);
  }

  cancelService(id: number): Observable<string> {
    return this.http.patch(`${this.base}/api/serviceRecord/${id}/cancel`, null, { responseType: 'text' });
  }

  // ── Invoices ──────────────────────────────────────────────────────────
  getInvoicesByService(serviceId: number): Observable<CustomerInvoice[]> {
    return this.http.get<CustomerInvoice[]>(`${this.base}/api/invoices/service/${serviceId}`);
  }
}
