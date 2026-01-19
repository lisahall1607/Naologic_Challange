export type WorkOrderStatus = 'open' | 'in_progress' | 'complete' | 'blocked';

export interface WorkOrder {
  id: string;
  name: string;
  workCenterId: string;
  startDate: string; // ISO string
  endDate: string;   // ISO string
  status: WorkOrderStatus;
}

export interface WorkCenter {
  id: string;
  name: string;
}
