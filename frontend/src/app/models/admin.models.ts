export interface PendingAgent {
  userId: number;
  userName: string;
  status: string;
  name: string;
  specialization: string;
  contactInfo: number;
}

export interface ApprovalRequest {
  userId: number;
  approved: boolean;
}

export interface SparePart {
  partId: number;
  name: string;
  quantityAvailable: number;
  reorderLevel: number;
  cost: number;
}

export interface SparePartRequest {
  name: string;
  quantityAvailable: number;
  reorderLevel: number;
  cost: number;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface InvoiceLineItem {
  partId: number;
  partName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Invoice {
  invoiceId: number;
  paymentStatus: string;
  serviceId: number;
  serviceType: string;
  scheduledDate: string;
  completionDate: string;
  vehicleModel: string;
  vehicleVin: string;
  agentName: string;
  laborFee: number;
  partsCost: number;
  totalAmount: number;
  lineItems: InvoiceLineItem[];
}
