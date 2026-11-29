export const moveSelection = (keys: readonly string[], current: string | null, delta: 1 | -1): string | null => {
  if (keys.length === 0) return null;
  const index = current === null ? -1 : keys.indexOf(current);
  if (index === -1) return delta === 1 ? keys[0]! : keys[keys.length - 1]!;
  return keys[Math.min(keys.length - 1, Math.max(0, index + delta))]!;
};
