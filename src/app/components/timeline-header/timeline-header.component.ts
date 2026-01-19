import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimelineScale } from '../../models/timeline.model';

@Component({
  selector: 'app-timeline-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './timeline-header.component.html',
  styleUrl: './timeline-header.component.scss'
})
export class TimelineHeaderComponent {
  @Input() scale: TimelineScale = 'month';
  @Output() scaleChange = new EventEmitter<TimelineScale>();
  @Output() navigatePrevious = new EventEmitter<void>();
  @Output() navigateNext = new EventEmitter<void>();
  @Output() navigateToday = new EventEmitter<void>();

  scales: TimelineScale[] = ['day', 'week', 'month'];

  setScale(scale: TimelineScale): void {
    this.scale = scale;
    this.scaleChange.emit(scale);
  }

  onNavigatePrevious(): void {
    this.navigatePrevious.emit();
  }

  onNavigateNext(): void {
    this.navigateNext.emit();
  }

  onNavigateToday(): void {
    this.navigateToday.emit();
  }
}
