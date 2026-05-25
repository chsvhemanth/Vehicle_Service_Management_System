import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PendingAgent, ApprovalRequest, SparePart, SparePartRequest, PageResponse, Invoice } from '../models/admin.models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private base = 'http://localhost:8000';

  constructor(private http: HttpClient) {}

  // ── Agent Approvals ──────────────────────────────────────────────────
  getPendingAgents(): Observable<PendingAgent[]> {
    return this.http.get<PendingAgent[]>(`${this.base}/admin/pending-agents`);
  }

  approveAgent(userId: number, approved: boolean): Observable<string> {
    const body: ApprovalRequest = { userId, approved };
    return this.http.post(`${this.base}/admin/approve`, body, { responseType: 'text' });
  }

  // ── Inventory ────────────────────────────────────────────────────────
  getSpareParts(page = 0, size = 10, sortBy = 'partId'): Observable<PageResponse<SparePart>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy);
    return this.http.get<PageResponse<SparePart>>(
      `${this.base}/api/inventoryservice/spare-parts`, { params }
    );
  }

  addSparePart(part: SparePartRequest): Observable<SparePart> {
    return this.http.post<SparePart>(`${this.base}/api/inventoryservice/spare-parts`, part);
  }

  updateSparePart(id: number, part: SparePartRequest): Observable<void> {
    return this.http.put<void>(`${this.base}/api/inventoryservice/spare-parts/${id}`, part);
  }

  deleteSparePart(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/api/inventoryservice/spare-parts/${id}`);
  }

  getLowStockParts(): Observable<SparePart[]> {
    return this.http.get<SparePart[]>(`${this.base}/api/inventoryservice/spare-parts/low-in-stock`);
  }

  reorderStock(id: number, amount: number): Observable<void> {
    const params = new HttpParams().set('amount', amount);
    return this.http.put<void>(`${this.base}/api/inventoryservice/spare-parts/${id}/reorder`, null, { params });
  }

  // ── Invoices ─────────────────────────────────────────────────────────
  getAllInvoices(): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(`${this.base}/api/invoices`);
  }

  getInvoicesByStatus(status: string): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(`${this.base}/api/invoices/status/${status}`);
  }

  getInvoiceById(id: number): Observable<Invoice> {
    return this.http.get<Invoice>(`${this.base}/api/invoices/${id}`);
  }

  updateInvoiceStatus(id: number, status: string): Observable<Invoice> {
    const params = new HttpParams().set('status', status);
    return this.http.put<Invoice>(`${this.base}/api/invoices/${id}/status`, null, { params });
  }
}
