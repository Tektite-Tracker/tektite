export const formatWaiting = (since: string | undefined, now: number): string => {
  const elapsed = since ? now - Date.parse(since) : Number.NaN;
  const minutes = Math.floor(elapsed / 60_000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const valid = !Number.isNaN(elapsed) && elapsed >= 0;
  return !valid ? '' : minutes < 1 ? '<1m' : minutes < 60 ? `${minutes}m` : hours < 24 ? `${hours}h` : `${days}d`;
};
