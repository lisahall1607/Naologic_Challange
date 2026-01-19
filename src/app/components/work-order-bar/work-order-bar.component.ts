import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkOrder } from '../../models/work-order.model';
import { getStatusConfig } from '../../config/status.config';

@Component({
  selector: 'app-work-order-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './work-order-bar.component.html',
  styleUrl: './work-order-bar.component.scss'
})
export class WorkOrderBarComponent {
  @Input() workOrder!: WorkOrder;
  @Input() left: number = 0;
  @Input() width: number = 100;
  @Input() isNew: boolean = false;
  @Output() edit = new EventEmitter<WorkOrder>();
  @Output() delete = new EventEmitter<string>();

  get statusConfig() {
    return getStatusConfig(this.workOrder.status);
  }

  get barStyles() {
    return {
      left: `${this.left}px`,
      width: `${this.width}px`,
      backgroundColor: this.statusConfig.backgroundColor,
      borderColor: this.statusConfig.borderColor,
    };
  }

  get pillStyles() {
    return {
      backgroundColor: this.statusConfig.pillBackground,
      color: this.statusConfig.pillTextColor,
    };
  }

  onEdit(event: Event): void {
    event.stopPropagation();
    this.edit.emit(this.workOrder);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.edit.emit(this.workOrder);
    }
  }
}
