import { WorkOrderStatus } from '../models/work-order.model';

export interface StatusConfig {
  label: string;
  backgroundColor: string;
  borderColor: string;
  pillBackground: string;
  pillTextColor: string;
}

export const STATUS_CONFIG: Record<WorkOrderStatus, StatusConfig> = {
  open: {
    label: 'Open',
    backgroundColor: '#EFF6FF',
    borderColor: 'rgba(59, 130, 246, 0.3)',
    pillBackground: '#DBEAFE',
    pillTextColor: '#1E40AF',
  },
  in_progress: {
    label: 'In Progress',
    backgroundColor: '#C3C7FF',
    borderColor: 'rgba(196, 181, 253, 0.3)',
    pillBackground: '#D6D8FF',
    pillTextColor: '#3E40DB',
  },
  complete: {
    label: 'Complete',
    backgroundColor: '#D1FAE5',
    borderColor: 'rgba(134, 239, 172, 0.3)',
    pillBackground: '#A7F3D0',
    pillTextColor: '#15803D',
  },
  blocked: {
    label: 'Blocked',
    backgroundColor: '#FEF3C7',
    borderColor: 'rgba(252, 211, 77, 0.3)',
    pillBackground: '#FDE68A',
    pillTextColor: '#D97706',
  },
};

export function getStatusConfig(status: WorkOrderStatus): StatusConfig {
  return STATUS_CONFIG[status];
}

export function getStatusLabel(status: WorkOrderStatus): string {
  return STATUS_CONFIG[status].label;
}

export function getAllStatuses(): WorkOrderStatus[] {
  return Object.keys(STATUS_CONFIG) as WorkOrderStatus[];
}

export function getStatusOptions(): Array<{ value: WorkOrderStatus; label: string }> {
  return getAllStatuses().map((status) => ({
    value: status,
    label: getStatusLabel(status),
  }));
}
