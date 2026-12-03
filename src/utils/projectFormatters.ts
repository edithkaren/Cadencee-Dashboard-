import type { ProjectStatus } from '../types/project';

export const PROJECT_STATUSES: ReadonlyArray<ProjectStatus> = [
  'Planning',
  'In Progress',
  'In Review',
  'Completed',
  'At Risk',
];

export function getStatusTextClass(status: ProjectStatus): string {
  switch (status) {
    case 'Completed':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'In Progress':
      return 'text-blue-700 dark:text-blue-400';
    case 'In Review':
      return 'text-amber-700 dark:text-amber-400';
    case 'At Risk':
      return 'text-rose-700 dark:text-rose-400';
    case 'Planning':
    default:
      return 'text-slate-600 dark:text-slate-400';
  }
}

export function getStatusBarClass(status: ProjectStatus): string {
  switch (status) {
    case 'Completed':
      return 'bg-emerald-600 dark:bg-emerald-500';
    case 'In Progress':
      return 'bg-blue-600 dark:bg-blue-500';
    case 'In Review':
      return 'bg-amber-500 dark:bg-amber-400';
    case 'At Risk':
      return 'bg-rose-600 dark:bg-rose-500';
    case 'Planning':
    default:
      return 'bg-slate-400 dark:bg-slate-500';
  }
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatShortDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (diffSeconds < 10) return 'Just now';
  if (diffSeconds < 60) return `${diffSeconds}s ago`;
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return formatShortDate(isoString);
}
