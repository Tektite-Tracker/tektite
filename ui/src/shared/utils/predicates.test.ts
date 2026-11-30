import { describe, expect, it } from 'vitest';
import { isHumanActor, isInteractiveTarget, isTypingTarget } from './predicates';

describe('isTypingTarget', () => {
  it('Shortcuts do not fire while typing', () => {
    expect(isTypingTarget({ tagName: 'INPUT' })).toBe(true);
    expect(isTypingTarget({ tagName: 'TEXTAREA' })).toBe(true);
    expect(isTypingTarget({ tagName: 'DIV', isContentEditable: true })).toBe(true);
    expect(isTypingTarget({ tagName: 'BODY' })).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });

  it('Opening and leaving a row', () => {
    expect(isInteractiveTarget({ tagName: 'DIV', closest: () => ({}) })).toBe(true);
    expect(isInteractiveTarget({ tagName: 'BODY', closest: () => null })).toBe(false);
  });
});

describe('isHumanActor', () => {
  it('The server acts as a non-human actor', () => {
    expect(isHumanActor('human:ana')).toBe(true);
    expect(isHumanActor('agent:claude')).toBe(false);
    expect(isHumanActor('')).toBe(false);
  });
});
