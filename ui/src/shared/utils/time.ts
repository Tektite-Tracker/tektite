const pad = (value: number) => String(value).padStart(2, '0');

const formatRemaining = (remaining: number): string => {
  const totalSeconds = Math.floor(remaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0 ? `${hours}h ${pad(minutes)}m` : `${minutes}:${pad(seconds)}`;
};

export const formatTimeLeft = (expiresAt: string, now: number): string => {
  const remaining = Date.parse(expiresAt) - now;
  return Number.isNaN(remaining) || remaining <= 0 ? '' : formatRemaining(remaining);
};

export const formatUntil = (expiresAt: string): string => {
  const date = new Date(expiresAt);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};
