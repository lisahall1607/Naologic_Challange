import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkOrder, WorkCenter } from '../../models/work-order.model';
import { TimelineScale, TimeCell, MonthGroup } from '../../models/timeline.model';
import { WorkCenterRowComponent } from '../work-center-row/work-center-row.component';
import { generateTimeCells, groupCellsByMonth, getCellWidth } from '../../utils/date-calculations';

@Component({
  selector: 'app-timeline-grid',
  standalone: true,
  imports: [CommonModule, WorkCenterRowComponent],
  templateUrl: './timeline-grid.component.html',
  styleUrl: './timeline-grid.component.scss'
})
export class TimelineGridComponent implements OnChanges {
  @Input() startDate!: Date;
  @Input() endDate!: Date;
  @Input() scale: TimelineScale = 'month';
  @Input() workCenters: WorkCenter[] = [];
  @Input() workOrders: WorkOrder[] = [];
  @Input() newWorkOrderIds: Set<string> = new Set();
  
  @Output() cellClick = new EventEmitter<{ workCenterId: string; startDate: Date; endDate: Date }>();
  @Output() editWorkOrder = new EventEmitter<WorkOrder>();
  @Output() deleteWorkOrder = new EventEmitter<string>();

  cells: TimeCell[] = [];
  monthGroups: MonthGroup[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['startDate'] || changes['endDate'] || changes['scale']) {
      this.updateCells();
    }
  }

  private updateCells(): void {
    if (this.startDate && this.endDate) {
      this.cells = generateTimeCells(this.startDate, this.endDate, this.scale);
      this.monthGroups = groupCellsByMonth(this.cells, this.scale);
    }
  }

  get cellWidth(): number {
    return getCellWidth(this.scale);
  }

  get totalWidth(): number {
    return this.cells.length * this.cellWidth;
  }

  get labelWidth(): number {
    return 200;
  }

  getWorkOrdersForWorkCenter(workCenterId: string): WorkOrder[] {
    return this.workOrders.filter(wo => wo.workCenterId === workCenterId);
  }

  onCellClick(event: { workCenterId: string; startDate: Date; endDate: Date }): void {
    this.cellClick.emit(event);
  }

  onEditWorkOrder(workOrder: WorkOrder): void {
    this.editWorkOrder.emit(workOrder);
  }

  onDeleteWorkOrder(workOrderId: string): void {
    this.deleteWorkOrder.emit(workOrderId);
  }

  trackByWorkCenter(index: number, workCenter: WorkCenter): string {
    return workCenter.id;
  }

  trackByMonthGroup(index: number, group: MonthGroup): string {
    return `${group.month}-${group.year}`;
  }

  trackByCell(index: number, cell: TimeCell): string {
    return cell.date.toISOString();
  }
}
