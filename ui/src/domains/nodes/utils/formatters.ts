export const formatExitCode = (code: number | null | undefined): string => (code === null || code === undefined ? '-' : String(code));

export const formatTimestamp = (iso: string): string => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
};
