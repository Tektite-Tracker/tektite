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
export const formatElapsed = (since: string | undefined, now: number): string => {
  const elapsed = since ? now - Date.parse(since) : Number.NaN;
  const minutes = Math.floor(elapsed / 60_000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const valid = !Number.isNaN(elapsed) && elapsed >= 0;
  return !valid ? '' : minutes < 1 ? '<1m' : minutes < 60 ? `${minutes}m` : hours < 24 ? `${hours}h` : `${days}d`;
};
