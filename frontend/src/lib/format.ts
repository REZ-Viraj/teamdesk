
export function formatDate(value: string | null): string {
  if (!value) return '—';

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export function formatRelativeTime(value: string): string {
  const date = new Date(value);
  const seconds = Math.floor((date.getTime() - Date.now()) / 1000);
  const absSeconds = Math.abs(seconds);

  const formatter = new Intl.RelativeTimeFormat('en', {
    numeric: 'auto',
  });

  if (absSeconds < 60) return formatter.format(seconds, 'second');

  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60) return formatter.format(minutes, 'minute');

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return formatter.format(hours, 'hour');

  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return formatter.format(days, 'day');

  const months = Math.round(days / 30);
  if (Math.abs(months) < 12) return formatter.format(months, 'month');

  return formatter.format(Math.round(days / 365), 'year');
}

export function formatDueDate(value: string | null): string {
  if (!value) return '—';

  const [year, month, day] = value.slice(0, 10).split('-').map(Number);

  if (!year || !month || !day) return '—';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}
