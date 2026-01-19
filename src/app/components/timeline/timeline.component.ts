import { Component, computed, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimelineHeaderComponent } from '../timeline-header/timeline-header.component';
import { TimelineGridComponent } from '../timeline-grid/timeline-grid.component';
import { WorkOrderDrawerComponent } from '../work-order-drawer/work-order-drawer.component';
import { WorkOrderService } from '../../services/work-order.service';
import { WorkOrder } from '../../models/work-order.model';
import { TimelineScale } from '../../models/timeline.model';
import { getDefaultTimelineRange, navigatePrevious, navigateNext } from '../../utils/date-calculations';

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [
    CommonModule,
    TimelineHeaderComponent,
    TimelineGridComponent,
    WorkOrderDrawerComponent,
  ],
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss'
})
export class TimelineComponent {
  private scaleSignal = signal<TimelineScale>('month');
  private startDateSignal = signal<Date>(new Date());
  private endDateSignal = signal<Date>(new Date());
  
  // Drawer state
  isDrawerOpen = signal(false);
  drawerMode = signal<'create' | 'edit'>('create');
  selectedWorkOrder = signal<WorkOrder | undefined>(undefined);
  drawerInitialStartDate = signal<Date | undefined>(undefined);
  drawerInitialEndDate = signal<Date | undefined>(undefined);
  drawerWorkCenterId = signal<string | undefined>(undefined);

  // Track newly created work orders for animation
  newWorkOrderIds = signal<Set<string>>(new Set());
  private previousWorkOrderIds = new Set<string>();

  scale = this.scaleSignal.asReadonly();
  startDate = this.startDateSignal.asReadonly();
  endDate = this.endDateSignal.asReadonly();

  workOrders = computed(() => this.workOrderService.workOrders());
  workCenters = computed(() => this.workOrderService.workCenters);

  constructor(private workOrderService: WorkOrderService) {
    // Initialize timeline range
    const range = getDefaultTimelineRange('month');
    this.startDateSignal.set(range.start);
    this.endDateSignal.set(range.end);

    // Initialize previous work order IDs
    this.previousWorkOrderIds = new Set(this.workOrders().map(wo => wo.id));

    // Track new work orders for animation
    effect(() => {
      const currentOrders = this.workOrders();
      const currentIds = new Set(currentOrders.map(wo => wo.id));
      
      const newIds = currentOrders
        .filter(wo => !this.previousWorkOrderIds.has(wo.id))
        .map(wo => wo.id);

      if (newIds.length > 0) {
        this.newWorkOrderIds.set(new Set(newIds));
        
        // Clear animation flag after 500ms
        setTimeout(() => {
          this.newWorkOrderIds.set(new Set());
        }, 500);
      }

      this.previousWorkOrderIds = currentIds;
    }, { allowSignalWrites: true });
  }

  onScaleChange(scale: TimelineScale): void {
    this.scaleSignal.set(scale);
    const range = getDefaultTimelineRange(scale);
    this.startDateSignal.set(range.start);
    this.endDateSignal.set(range.end);
  }

  onNavigatePrevious(): void {
    const newStart = navigatePrevious(this.startDateSignal(), this.scaleSignal());
    const newEnd = navigatePrevious(this.endDateSignal(), this.scaleSignal());
    this.startDateSignal.set(newStart);
    this.endDateSignal.set(newEnd);
  }

  onNavigateNext(): void {
    const newStart = navigateNext(this.startDateSignal(), this.scaleSignal());
    const newEnd = navigateNext(this.endDateSignal(), this.scaleSignal());
    this.startDateSignal.set(newStart);
    this.endDateSignal.set(newEnd);
  }

  onNavigateToday(): void {
    const range = getDefaultTimelineRange(this.scaleSignal());
    this.startDateSignal.set(range.start);
    this.endDateSignal.set(range.end);
  }

  onCellClick(event: { workCenterId: string; startDate: Date; endDate: Date }): void {
    this.drawerMode.set('create');
    this.selectedWorkOrder.set(undefined);
    this.drawerInitialStartDate.set(event.startDate);
    this.drawerInitialEndDate.set(event.endDate);
    this.drawerWorkCenterId.set(event.workCenterId);
    this.isDrawerOpen.set(true);
  }

  onEditWorkOrder(workOrder: WorkOrder): void {
    this.drawerMode.set('edit');
    this.selectedWorkOrder.set(workOrder);
    this.drawerInitialStartDate.set(undefined);
    this.drawerInitialEndDate.set(undefined);
    this.drawerWorkCenterId.set(workOrder.workCenterId);
    this.isDrawerOpen.set(true);
  }

  onDeleteWorkOrder(workOrderId: string): void {
    this.workOrderService.deleteWorkOrder(workOrderId);
    this.isDrawerOpen.set(false);
  }

  onSaveWorkOrder(workOrderData: Omit<WorkOrder, 'id'> & { id?: string }): void {
    if (this.drawerMode() === 'create') {
      this.workOrderService.createWorkOrder(workOrderData);
    } else if (workOrderData.id) {
      this.workOrderService.updateWorkOrder(workOrderData.id, workOrderData);
    }
    this.isDrawerOpen.set(false);
  }

  onCancelDrawer(): void {
    this.isDrawerOpen.set(false);
  }
}
