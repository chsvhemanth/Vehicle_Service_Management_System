import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'warning' | 'info';
  text: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private counter = 0;
  private _toasts = new BehaviorSubject<ToastMessage[]>([]);
  toasts$ = this._toasts.asObservable();

  success(text: string): void  { this.add('success', text); }
  error(text: string): void    { this.add('error', text); }
  warning(text: string): void  { this.add('warning', text); }
  info(text: string): void     { this.add('info', text); }

  private add(type: ToastMessage['type'], text: string): void {
    const id = ++this.counter;
    const msg: ToastMessage = { id, type, text };
    this._toasts.next([...this._toasts.getValue(), msg]);
    setTimeout(() => this.remove(id), 3500);
  }

  remove(id: number): void {
    this._toasts.next(this._toasts.getValue().filter(t => t.id !== id));
  }
}
