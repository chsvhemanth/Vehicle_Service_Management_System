import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AgentServiceRecord, AgentSparePart, PartsUsed } from '../models/agent.models';

@Injectable({ providedIn: 'root' })
export class AgentService {
  private base = 'http://localhost:8000';

  constructor(private http: HttpClient) {}

  // ── Available (PENDING) Services ─────────────────────────────────────
  getPendingServices(): Observable<AgentServiceRecord[]> {
    return this.http.get<AgentServiceRecord[]>(`${this.base}/api/serviceRecord/pending`);
  }

  // ── Agent's Own Services ─────────────────────────────────────────────
  getMyServices(agentId: number): Observable<AgentServiceRecord[]> {
    return this.http.get<AgentServiceRecord[]>(`${this.base}/api/serviceRecord/agent/${agentId}`);
  }

  // ── Single Service Full Detail ───────────────────────────────────────
  getServiceById(serviceId: number): Observable<AgentServiceRecord> {
    return this.http.get<AgentServiceRecord>(`${this.base}/api/serviceRecord/${serviceId}`);
  }

  // ── Accept a PENDING service ─────────────────────────────────────────
  acceptService(serviceId: number): Observable<string> {
    return this.http.patch(
      `${this.base}/api/serviceRecord/${serviceId}/accept`, null,
      { responseType: 'text' }
    );
  }

  // ── Mark service as complete ─────────────────────────────────────────
  completeService(serviceId: number): Observable<string> {
    return this.http.patch(
      `${this.base}/api/serviceRecord/${serviceId}/complete`, null,
      { responseType: 'text' }
    );
  }

  // ── Add parts to an accepted service ────────────────────────────────
  addParts(serviceId: number, parts: PartsUsed[]): Observable<string> {
    return this.http.patch(
      `${this.base}/api/serviceRecord/${serviceId}/parts`, parts,
      { responseType: 'text' }
    );
  }

  // ── Generate invoice after completion ───────────────────────────────
  generateInvoice(serviceId: number): Observable<unknown> {
    return this.http.post(`${this.base}/api/invoices/generate/${serviceId}`, null);
  }

  // ── Spare parts from inventory ───────────────────────────────────────
  getSpareParts(): Observable<any> {
    const params = new HttpParams().set('page', 0).set('size', 200);
    return this.http.get<any>(`${this.base}/api/inventoryservice/spare-parts`, { params });
  }
}
