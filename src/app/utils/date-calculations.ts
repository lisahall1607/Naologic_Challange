import {
  startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth,
  addDays, addWeeks, addMonths, subDays, subWeeks, subMonths,
  differenceInDays, differenceInWeeks, differenceInMonths,
  format, isSameDay, isSameMonth, isWeekend, isToday,
  eachDayOfInterval, eachWeekOfInterval, eachMonthOfInterval
} from 'date-fns';
import { TimelineScale, TimeCell, MonthGroup } from '../models/timeline.model';

export function getCellWidth(scale: TimelineScale): number {
  switch (scale) {
    case 'day': return 40;
    case 'week': return 80;
    case 'month': return 120;
    default: return 40;
  }
}

export function getNavigationStep(scale: TimelineScale): number {
  switch (scale) {
    case 'day': return 7; // Navigate by weeks when viewing days
    case 'week': return 4; // Navigate by 4 weeks
    case 'month': return 3; // Navigate by quarters
    default: return 7;
  }
}

export function navigatePrevious(currentStart: Date, scale: TimelineScale): Date {
  const step = getNavigationStep(scale);
  switch (scale) {
    case 'day': return subDays(currentStart, step);
    case 'week': return subWeeks(currentStart, step);
    case 'month': return subMonths(currentStart, step);
    default: return subDays(currentStart, step);
  }
}

export function navigateNext(currentStart: Date, scale: TimelineScale): Date {
  const step = getNavigationStep(scale);
  switch (scale) {
    case 'day': return addDays(currentStart, step);
    case 'week': return addWeeks(currentStart, step);
    case 'month': return addMonths(currentStart, step);
    default: return addDays(currentStart, step);
  }
}

export function generateTimeCells(startDate: Date, endDate: Date, scale: TimelineScale): TimeCell[] {
  const cellWidth = getCellWidth(scale);
  
  switch (scale) {
    case 'day': {
      const days = eachDayOfInterval({ start: startDate, end: endDate });
      return days.map(date => ({
        date,
        label: format(date, 'd'),
        subLabel: format(date, 'EEE'),
        width: cellWidth,
        isToday: isToday(date),
        isWeekend: isWeekend(date),
      }));
    }
    case 'week': {
      const weeks = eachWeekOfInterval({ start: startDate, end: endDate }, { weekStartsOn: 1 });
      return weeks.map(date => ({
        date,
        label: `W${format(date, 'w')}`,
        subLabel: format(date, 'MMM d'),
        width: cellWidth,
        isToday: false,
      }));
    }
    case 'month': {
      const months = eachMonthOfInterval({ start: startDate, end: endDate });
      return months.map(date => ({
        date,
        label: format(date, 'MMM'),
        subLabel: format(date, 'yyyy'),
        width: cellWidth,
        isToday: false,
      }));
    }
    default:
      return [];
  }
}

export function groupCellsByMonth(cells: TimeCell[], scale: TimelineScale): MonthGroup[] {
  if (scale === 'month') {
    // For month scale, each cell is its own "group"
    return cells.map(cell => ({
      month: format(cell.date, 'MMMM'),
      year: cell.date.getFullYear(),
      cells: [cell],
      colspan: 1,
    }));
  }

  const groups: MonthGroup[] = [];
  let currentGroup: MonthGroup | null = null;

  for (const cell of cells) {
    const monthKey = format(cell.date, 'MMMM yyyy');
    
    if (!currentGroup || `${currentGroup.month} ${currentGroup.year}` !== monthKey) {
      if (currentGroup) {
        groups.push(currentGroup);
      }
      currentGroup = {
        month: format(cell.date, 'MMMM'),
        year: cell.date.getFullYear(),
        cells: [cell],
        colspan: 1,
      };
    } else {
      currentGroup.cells.push(cell);
      currentGroup.colspan++;
    }
  }

  if (currentGroup) {
    groups.push(currentGroup);
  }

  return groups;
}

export function calculateWorkOrderPosition(
  workOrderStart: Date,
  workOrderEnd: Date,
  timelineStart: Date,
  timelineEnd: Date,
  scale: TimelineScale,
  totalWidth: number
): { left: number; width: number; visible: boolean } {
  const cellWidth = getCellWidth(scale);
  
  // Check if work order is visible in timeline
  if (workOrderEnd < timelineStart || workOrderStart > timelineEnd) {
    return { left: 0, width: 0, visible: false };
  }

  // Clamp dates to timeline range
  const clampedStart = workOrderStart < timelineStart ? timelineStart : workOrderStart;
  const clampedEnd = workOrderEnd > timelineEnd ? timelineEnd : workOrderEnd;

  let startOffset: number;
  let duration: number;

  switch (scale) {
    case 'day': {
      startOffset = differenceInDays(clampedStart, timelineStart);
      duration = differenceInDays(clampedEnd, clampedStart) + 1;
      break;
    }
    case 'week': {
      startOffset = differenceInDays(clampedStart, timelineStart) / 7;
      duration = (differenceInDays(clampedEnd, clampedStart) + 1) / 7;
      break;
    }
    case 'month': {
      // Calculate fractional months
      const startMonthDiff = (clampedStart.getFullYear() - timelineStart.getFullYear()) * 12 +
        (clampedStart.getMonth() - timelineStart.getMonth()) +
        (clampedStart.getDate() - 1) / 30;
      const endMonthDiff = (clampedEnd.getFullYear() - timelineStart.getFullYear()) * 12 +
        (clampedEnd.getMonth() - timelineStart.getMonth()) +
        clampedEnd.getDate() / 30;
      startOffset = startMonthDiff;
      duration = endMonthDiff - startMonthDiff;
      break;
    }
    default:
      startOffset = 0;
      duration = 0;
  }

  const left = startOffset * cellWidth;
  const width = Math.max(duration * cellWidth, cellWidth * 0.5); // Minimum width

  return { left, width, visible: true };
}

export function getDateRangeForCell(date: Date, scale: TimelineScale): { start: Date; end: Date } {
  switch (scale) {
    case 'day':
      return { start: startOfDay(date), end: endOfDay(date) };
    case 'week':
      return { start: startOfWeek(date, { weekStartsOn: 1 }), end: endOfWeek(date, { weekStartsOn: 1 }) };
    case 'month':
      return { start: startOfMonth(date), end: endOfMonth(date) };
    default:
      return { start: date, end: date };
  }
}

export function getDefaultTimelineRange(scale: TimelineScale): { start: Date; end: Date } {
  const now = new Date();
  
  switch (scale) {
    case 'day':
      return {
        start: startOfMonth(now),
        end: addDays(startOfMonth(now), 60),
      };
    case 'week':
      return {
        start: startOfMonth(now),
        end: addMonths(startOfMonth(now), 6),
      };
    case 'month':
      return {
        start: startOfMonth(subMonths(now, 2)),
        end: addMonths(startOfMonth(now), 12),
      };
    default:
      return {
        start: startOfMonth(now),
        end: addMonths(startOfMonth(now), 12),
      };
  }
}
