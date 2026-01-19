import { Injectable, signal, computed } from '@angular/core';
import { WorkOrder, WorkCenter } from '../models/work-order.model';

const STORAGE_KEY = 'naologic_work_orders';

@Injectable({
  providedIn: 'root'
})
export class WorkOrderService {
  private workOrdersSignal = signal<WorkOrder[]>([]);
  
  readonly workOrders = this.workOrdersSignal.asReadonly();
  
  readonly workCenters: WorkCenter[] = [
    { id: 'genesis-hardware', name: 'Genesis Hardware' },
    { id: 'rodriques-electrics', name: 'Rodriques Electrics' },
    { id: 'konsulting-inc', name: 'Konsulting Inc' },
    { id: 'mcmarrow-distribution', name: 'McMarrow Distribution' },
    { id: 'spartan-manufacturing', name: 'Spartan Manufacturing' },
  ];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.workOrdersSignal.set(parsed);
      } else {
        // Initialize with sample data
        this.workOrdersSignal.set(this.getSampleData());
        this.saveToStorage();
      }
    } catch {
      this.workOrdersSignal.set(this.getSampleData());
      this.saveToStorage();
    }
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.workOrdersSignal()));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }

  private generateId(): string {
    return `wo-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  getWorkOrdersByWorkCenter(workCenterId: string): WorkOrder[] {
    return this.workOrdersSignal().filter(wo => wo.workCenterId === workCenterId);
  }

  createWorkOrder(workOrder: Omit<WorkOrder, 'id'>): WorkOrder {
    const newWorkOrder: WorkOrder = {
      ...workOrder,
      id: this.generateId(),
    };
    this.workOrdersSignal.update(orders => [...orders, newWorkOrder]);
    this.saveToStorage();
    return newWorkOrder;
  }

  updateWorkOrder(id: string, updates: Partial<WorkOrder>): void {
    this.workOrdersSignal.update(orders =>
      orders.map(wo => wo.id === id ? { ...wo, ...updates } : wo)
    );
    this.saveToStorage();
  }

  deleteWorkOrder(id: string): void {
    this.workOrdersSignal.update(orders => orders.filter(wo => wo.id !== id));
    this.saveToStorage();
  }

  resetToSampleData(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.workOrdersSignal.set(this.getSampleData());
    this.saveToStorage();
  }

  checkOverlap(workOrder: Partial<WorkOrder>, excludeId?: string): WorkOrder | null {
    const orders = this.workOrdersSignal();
    const startDate = new Date(workOrder.startDate!);
    const endDate = new Date(workOrder.endDate!);

    for (const wo of orders) {
      if (excludeId && wo.id === excludeId) continue;
      if (wo.workCenterId !== workOrder.workCenterId) continue;

      const woStart = new Date(wo.startDate);
      const woEnd = new Date(wo.endDate);

      // Check for overlap: two ranges overlap if start1 < end2 AND start2 < end1
      if (startDate < woEnd && woStart < endDate) {
        return wo;
      }
    }

    return null;
  }

  private getSampleData(): WorkOrder[] {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    return [
      {
        id: 'sample-1',
        name: 'Intrix Ltd',
        workCenterId: 'genesis-hardware',
        startDate: new Date(year, month - 1, 1).toISOString(),
        endDate: new Date(year, month, 15).toISOString(),
        status: 'complete',
      },
      {
        id: 'sample-2',
        name: 'Genesis Q1 Project',
        workCenterId: 'genesis-hardware',
        startDate: new Date(year, month + 1, 10).toISOString(),
        endDate: new Date(year, month + 2, 20).toISOString(),
        status: 'open',
      },
      {
        id: 'sample-3',
        name: 'Konsulting Project',
        workCenterId: 'konsulting-inc',
        startDate: new Date(year, month - 1, 20).toISOString(),
        endDate: new Date(year, month, 10).toISOString(),
        status: 'in_progress',
      },
      {
        id: 'sample-4',
        name: 'Phase 2 Development',
        workCenterId: 'konsulting-inc',
        startDate: new Date(year, month, 15).toISOString(),
        endDate: new Date(year, month + 1, 15).toISOString(),
        status: 'in_progress',
      },
      {
        id: 'sample-5',
        name: 'Compleks Systems',
        workCenterId: 'konsulting-inc',
        startDate: new Date(year, month + 2, 1).toISOString(),
        endDate: new Date(year, month + 3, 15).toISOString(),
        status: 'open',
      },
      {
        id: 'sample-6',
        name: 'McMarrow Distribution',
        workCenterId: 'mcmarrow-distribution',
        startDate: new Date(year, month, 1).toISOString(),
        endDate: new Date(year, month, 28).toISOString(),
        status: 'blocked',
      },
      {
        id: 'sample-7',
        name: 'Inventory Update',
        workCenterId: 'mcmarrow-distribution',
        startDate: new Date(year, month + 1, 20).toISOString(),
        endDate: new Date(year, month + 2, 10).toISOString(),
        status: 'in_progress',
      },
      {
        id: 'sample-8',
        name: 'Rodriques Project',
        workCenterId: 'rodriques-electrics',
        startDate: new Date(year, month, 5).toISOString(),
        endDate: new Date(year, month + 1, 20).toISOString(),
        status: 'open',
      },
      {
        id: 'sample-9',
        name: 'Electrical Audit',
        workCenterId: 'rodriques-electrics',
        startDate: new Date(year, month + 2, 1).toISOString(),
        endDate: new Date(year, month + 2, 15).toISOString(),
        status: 'open',
      },
      {
        id: 'sample-10',
        name: 'Spartan Manufacturing',
        workCenterId: 'spartan-manufacturing',
        startDate: new Date(year, month, 10).toISOString(),
        endDate: new Date(year, month + 1, 5).toISOString(),
        status: 'in_progress',
      },
    ];
  }
}
