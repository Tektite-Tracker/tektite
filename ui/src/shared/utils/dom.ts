type FocusTarget = { tagName?: string; isContentEditable?: boolean; closest?: (selector: string) => unknown };

const typingTags = ['INPUT', 'TEXTAREA', 'SELECT'];

export const isTypingTarget = (target: FocusTarget | null) =>
  target !== null && (typingTags.includes(target.tagName ?? '') || target.isContentEditable === true);

export const isInteractiveTarget = (target: FocusTarget | null) =>
  target !== null &&
  (isTypingTarget(target) || Boolean(target.closest?.('button, a, [role="option"], [role="menuitem"], [role="tab"]')));

export const moveSelection = (keys: readonly string[], current: string | null, delta: 1 | -1): string | null => {
  const index = current === null ? -1 : keys.indexOf(current);
  const fallback = delta === 1 ? keys[0] : keys[keys.length - 1];
  return keys.length === 0
    ? null
    : index === -1
      ? fallback!
      : keys[Math.min(keys.length - 1, Math.max(0, index + delta))]!;
};

export function cx(...names: readonly (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(' ');
}

export function copyText(text: string): void {
  void navigator.clipboard?.writeText(text).catch(() => undefined);
}
