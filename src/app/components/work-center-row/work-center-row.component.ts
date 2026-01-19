import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkOrder, WorkCenter } from '../../models/work-order.model';
import { TimelineScale, TimeCell } from '../../models/timeline.model';
import { WorkOrderBarComponent } from '../work-order-bar/work-order-bar.component';
import { calculateWorkOrderPosition, getCellWidth, getDateRangeForCell } from '../../utils/date-calculations';

@Component({
  selector: 'app-work-center-row',
  standalone: true,
  imports: [CommonModule, WorkOrderBarComponent],
  templateUrl: './work-center-row.component.html',
  styleUrl: './work-center-row.component.scss'
})
export class WorkCenterRowComponent {
  @Input() workCenter!: WorkCenter;
  @Input() workOrders: WorkOrder[] = [];
  @Input() cells: TimeCell[] = [];
  @Input() scale: TimelineScale = 'month';
  @Input() timelineStart!: Date;
  @Input() timelineEnd!: Date;
  @Input() newWorkOrderIds: Set<string> = new Set();
  
  @Output() cellClick = new EventEmitter<{ workCenterId: string; startDate: Date; endDate: Date }>();
  @Output() editWorkOrder = new EventEmitter<WorkOrder>();
  @Output() deleteWorkOrder = new EventEmitter<string>();

  get cellWidth(): number {
    return getCellWidth(this.scale);
  }

  get totalWidth(): number {
    return this.cells.length * this.cellWidth;
  }

  getWorkOrderPosition(workOrder: WorkOrder): { left: number; width: number; visible: boolean } {
    return calculateWorkOrderPosition(
      new Date(workOrder.startDate),
      new Date(workOrder.endDate),
      this.timelineStart,
      this.timelineEnd,
      this.scale,
      this.totalWidth
    );
  }

  onCellClick(cell: TimeCell): void {
    const { start, end } = getDateRangeForCell(cell.date, this.scale);
    this.cellClick.emit({
      workCenterId: this.workCenter.id,
      startDate: start,
      endDate: end,
    });
  }

  onEditWorkOrder(workOrder: WorkOrder): void {
    this.editWorkOrder.emit(workOrder);
  }

  isNewWorkOrder(workOrderId: string): boolean {
    return this.newWorkOrderIds.has(workOrderId);
  }

  trackByWorkOrder(index: number, workOrder: WorkOrder): string {
    return workOrder.id;
  }

  trackByCell(index: number, cell: TimeCell): string {
    return cell.date.toISOString();
  }
}
