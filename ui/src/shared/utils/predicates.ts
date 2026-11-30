type FocusTarget = { tagName?: string; isContentEditable?: boolean; closest?: (selector: string) => unknown };

const typingTags = ['INPUT', 'TEXTAREA', 'SELECT'];

export const isTypingTarget = (target: FocusTarget | null) =>
  target !== null && (typingTags.includes(target.tagName ?? '') || target.isContentEditable === true);

export const isInteractiveTarget = (target: FocusTarget | null) =>
  target !== null && (isTypingTarget(target) || Boolean(target.closest?.('button, a, [role="option"], [role="menuitem"], [role="tab"]')));

export const isHumanActor = (actor: string) => actor.startsWith('human:');
