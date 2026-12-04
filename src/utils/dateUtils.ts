import { Priority } from '../types/study';

/**
 * Formats a Date object as local YYYY-MM-DD string.
 */
export function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a YYYY-MM-DD date string offset by `days` from today.
 */
export function getRelativeDateString(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return toLocalDateString(date);
}

/**
 * Parses a YYYY-MM-DD string safely into a local midnight Date.
 */
export function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) {
    return new Date(NaN);
  }
  return new Date(year, month - 1, day);
}

/**
 * Formats YYYY-MM-DD into a human-friendly readable date (e.g., "Dec 6, 2026").
 */
export function formatDisplayDate(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  if (Number.isNaN(date.getTime())) {
    return dateStr;
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export interface DeadlineStatus {
  label: string;
  isOverdue: boolean;
  isUrgent: boolean;
  daysDiff: number;
}

/**
 * Computes human-readable relative deadline status for a YYYY-MM-DD date string.
 */
export function getDeadlineStatus(dateStr: string, completed: boolean): DeadlineStatus {
  const target = parseLocalDate(dateStr);
  if (Number.isNaN(target.getTime())) {
    return { label: 'No date', isOverdue: false, isUrgent: false, daysDiff: 999 };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - today.getTime();
  const daysDiff = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (completed) {
    return {
      label: formatDisplayDate(dateStr),
      isOverdue: false,
      isUrgent: false,
      daysDiff,
    };
  }

  if (daysDiff < 0) {
    const overdueDays = Math.abs(daysDiff);
    return {
      label: overdueDays === 1 ? 'Overdue by 1 day' : `Overdue by ${overdueDays} days`,
      isOverdue: true,
      isUrgent: true,
      daysDiff,
    };
  }

  if (daysDiff === 0) {
    return {
      label: 'Due today',
      isOverdue: false,
      isUrgent: true,
      daysDiff,
    };
  }

  if (daysDiff === 1) {
    return {
      label: 'Due tomorrow',
      isOverdue: false,
      isUrgent: true,
      daysDiff,
    };
  }

  if (daysDiff <= 7) {
    return {
      label: `Due in ${daysDiff} days`,
      isOverdue: false,
      isUrgent: daysDiff <= 3,
      daysDiff,
    };
  }

  return {
    label: formatDisplayDate(dateStr),
    isOverdue: false,
    isUrgent: false,
    daysDiff,
  };
}

export function getPriorityWeight(priority: Priority): number {
  switch (priority) {
    case 'High':
      return 3;
    case 'Medium':
      return 2;
    case 'Low':
      return 1;
  }
}
