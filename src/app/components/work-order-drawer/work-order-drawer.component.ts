import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges, ElementRef, ViewChild, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { format, parse, isValid, isAfter } from 'date-fns';
import { WorkOrder, WorkOrderStatus } from '../../models/work-order.model';
import { getStatusConfig, getStatusOptions } from '../../config/status.config';
import { WorkOrderService } from '../../services/work-order.service';

const DATE_FORMAT = 'MM.dd.yyyy';

@Component({
  selector: 'app-work-order-drawer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './work-order-drawer.component.html',
  styleUrl: './work-order-drawer.component.scss'
})
export class WorkOrderDrawerComponent implements OnChanges {
  @Input() isOpen: boolean = false;
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() workOrder?: WorkOrder;
  @Input() initialStartDate?: Date;
  @Input() initialEndDate?: Date;
  @Input() workCenterId?: string;
  
  @Output() save = new EventEmitter<Omit<WorkOrder, 'id'> & { id?: string }>();
  @Output() cancel = new EventEmitter<void>();
  @Output() delete = new EventEmitter<string>();

  @ViewChild('nameInput') nameInput!: ElementRef<HTMLInputElement>;

  form: FormGroup;
  statusOptions = getStatusOptions();
  overlapError: string | null = null;

  constructor(
    private fb: FormBuilder,
    private workOrderService: WorkOrderService
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(1)]],
      status: ['open' as WorkOrderStatus, Validators.required],
      startDate: ['', [Validators.required, this.dateValidator.bind(this)]],
      endDate: ['', [Validators.required, this.dateValidator.bind(this)]],
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] && this.isOpen) {
      this.initializeForm();
      setTimeout(() => this.nameInput?.nativeElement?.focus(), 100);
    }
    if (changes['isOpen'] && !this.isOpen) {
      this.resetForm();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isOpen) {
      this.onCancel();
    }
  }

  private initializeForm(): void {
    this.overlapError = null;
    
    if (this.mode === 'edit' && this.workOrder) {
      this.form.patchValue({
        name: this.workOrder.name,
        status: this.workOrder.status,
        startDate: format(new Date(this.workOrder.startDate), DATE_FORMAT),
        endDate: format(new Date(this.workOrder.endDate), DATE_FORMAT),
      });
    } else {
      this.form.patchValue({
        name: '',
        status: 'open',
        startDate: this.initialStartDate ? format(this.initialStartDate, DATE_FORMAT) : '',
        endDate: this.initialEndDate ? format(this.initialEndDate, DATE_FORMAT) : '',
      });
    }
  }

  private resetForm(): void {
    this.form.reset({
      name: '',
      status: 'open',
      startDate: '',
      endDate: '',
    });
    this.overlapError = null;
  }

  private dateValidator(control: { value: string }): { [key: string]: boolean } | null {
    if (!control.value) return null;
    
    try {
      const parsed = parse(control.value, DATE_FORMAT, new Date());
      if (!isValid(parsed)) {
        return { invalidDate: true };
      }
    } catch {
      return { invalidDate: true };
    }
    return null;
  }

  private parseDate(dateString: string): Date | null {
    if (!dateString?.trim()) return null;
    
    try {
      const parsed = parse(dateString, DATE_FORMAT, new Date());
      if (isValid(parsed)) {
        return parsed;
      }
    } catch {
      // Invalid date
    }
    return null;
  }

  get currentStatusConfig() {
    const status = this.form.get('status')?.value as WorkOrderStatus;
    return getStatusConfig(status || 'open');
  }

  get isEndDateBeforeStartDate(): boolean {
    const startDate = this.parseDate(this.form.get('startDate')?.value);
    const endDate = this.parseDate(this.form.get('endDate')?.value);
    
    if (startDate && endDate) {
      return isAfter(startDate, endDate);
    }
    return false;
  }

  checkOverlap(): void {
    this.overlapError = null;
    
    const startDate = this.parseDate(this.form.get('startDate')?.value);
    const endDate = this.parseDate(this.form.get('endDate')?.value);
    const workCenterId = this.workOrder?.workCenterId || this.workCenterId;
    
    if (!startDate || !endDate || !workCenterId) return;
    
    const overlappingOrder = this.workOrderService.checkOverlap(
      {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        workCenterId,
      },
      this.mode === 'edit' ? this.workOrder?.id : undefined
    );
    
    if (overlappingOrder) {
      this.overlapError = `Overlaps with "${overlappingOrder.name}" (${format(new Date(overlappingOrder.startDate), 'MMM d')} - ${format(new Date(overlappingOrder.endDate), 'MMM d')})`;
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.isEndDateBeforeStartDate) {
      return;
    }

    this.checkOverlap();
    if (this.overlapError) {
      return;
    }

    const startDate = this.parseDate(this.form.get('startDate')?.value);
    const endDate = this.parseDate(this.form.get('endDate')?.value);

    if (!startDate || !endDate) return;

    // Set times
    const startDateLocal = new Date(startDate);
    startDateLocal.setHours(0, 0, 0, 0);
    
    const endDateLocal = new Date(endDate);
    endDateLocal.setHours(23, 59, 59, 999);

    const workOrderData: Omit<WorkOrder, 'id'> & { id?: string } = {
      id: this.mode === 'edit' && this.workOrder ? this.workOrder.id : undefined,
      name: this.form.get('name')?.value.trim(),
      workCenterId: this.workOrder?.workCenterId || this.workCenterId || '',
      startDate: startDateLocal.toISOString(),
      endDate: endDateLocal.toISOString(),
      status: this.form.get('status')?.value,
    };

    this.save.emit(workOrderData);
  }

  onCancel(): void {
    this.cancel.emit();
  }

  onDelete(): void {
    if (this.mode === 'edit' && this.workOrder?.id) {
      if (confirm('Are you sure you want to delete this work order?')) {
        this.delete.emit(this.workOrder.id);
      }
    }
  }

  onOverlayClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onCancel();
    }
  }

  onDateInput(): void {
    // Clear overlap error when dates change
    this.overlapError = null;
  }
}
