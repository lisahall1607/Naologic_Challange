export type TimelineScale = 'day' | 'week' | 'month';

export interface TimelineConfig {
  scale: TimelineScale;
  startDate: Date;
  endDate: Date;
  cellWidth: number;
}

export interface TimeCell {
  date: Date;
  label: string;
  subLabel?: string;
  width: number;
  isToday?: boolean;
  isWeekend?: boolean;
}

export interface MonthGroup {
  month: string;
  year: number;
  cells: TimeCell[];
  colspan: number;
}
