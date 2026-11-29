export const formatWaiting = (since: string | undefined, now: number): string => {
  if (!since) return '';
  const elapsed = now - Date.parse(since);
  if (Number.isNaN(elapsed) || elapsed < 0) return '';
  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 1) return '<1m';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
};
