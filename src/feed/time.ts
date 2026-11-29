const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Just now", "40m ago", "5h ago", "3d ago", or "24 Feb" for anything a week or more old (or in the future). */
export function formatAgo(iso: string, now: Date): string {
  const then = new Date(iso);
  const mins = Math.floor((now.getTime() - then.getTime()) / 60_000);
  if (mins >= 0 && mins < 1) return "Just now";
  if (mins >= 1 && mins < 60) return `${mins}m ago`;
  if (mins >= 60 && mins < 24 * 60) return `${Math.floor(mins / 60)}h ago`;
  if (mins >= 24 * 60 && mins < 7 * 24 * 60) return `${Math.floor(mins / (24 * 60))}d ago`;
  return `${then.getDate()} ${months[then.getMonth()]}`;
}
