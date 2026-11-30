export const moveSelection = (keys: readonly string[], current: string | null, delta: 1 | -1): string | null => {
  const index = current === null ? -1 : keys.indexOf(current);
  const fallback = delta === 1 ? keys[0] : keys[keys.length - 1];
  return keys.length === 0 ? null : index === -1 ? fallback! : keys[Math.min(keys.length - 1, Math.max(0, index + delta))]!;
};
