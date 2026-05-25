export interface Vehicle {
  vehicleId: number;
  customerId: number;
  vin: string;
  model: string;
  year: number;
  status: string;
}

export interface VehicleRequest {
  vin: string;
  model: string;
  year: number;
  status: string;
}

export interface ServiceRecord {
  serviceId: number;
  serviceType: string;
  scheduledDate: string;
  status: string;
  vehicleId: number;
  vehicleModel: string;
}

export interface ServiceRequest {
  vehicleId: number;
  serviceType: string;
  scheduledDate: string;
}

export interface CustomerInvoiceLineItem {
  partId: number;
  partName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface CustomerInvoice {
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
  lineItems: CustomerInvoiceLineItem[];
}
