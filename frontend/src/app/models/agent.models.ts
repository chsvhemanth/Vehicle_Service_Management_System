/** Matches ServiceListDto — used for pending and agent service lists */
export interface AgentServiceRecord {
  serviceId: number;
  serviceType: string;
  scheduledDate: string;
  status: string;
  vehicleId: number;
  vehicleModel: string;
  // AgentServiceListDto extra fields (present when fetched via /agent/{agentId})
  customerId?: number;
  customerName?: string;
  // ServiceFullDetailsDto extra fields (present when fetched via /{serviceId})
  completionDate?: string;
  vehicleVin?: string;
  agentId?: number;
  agentName?: string;
  agentSpecialization?: string;
  partsList?: PartsUsed[];
}

/** Matches PartsDto — partId + quantityUsed */
export interface PartsUsed {
  partId: number;
  quantityUsed: number;
}

/** Spare part from inventory */
export interface AgentSparePart {
  partId: number;
  name: string;
  quantityAvailable: number;
  cost: number;
}
