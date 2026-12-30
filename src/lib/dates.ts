// Dates are plain YYYY-MM-DD strings. Formatting in UTC stops them slipping
// back a day in American time zones.
const format = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

export function formatDate(date: string): string {
  return format.format(new Date(date));
}

export function formatDateRange(start: string, end: string): string {
  return format.formatRange(new Date(start), new Date(end));
}
