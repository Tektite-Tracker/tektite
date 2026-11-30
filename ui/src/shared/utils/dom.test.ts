import { describe, expect, it } from 'vitest';
import { isInteractiveTarget, isTypingTarget, moveSelection } from './dom';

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

describe('moveSelection', () => {
  it('Moving through a list', () => {
    const keys = ['a', 'b', 'c'];
    expect(moveSelection(keys, 'a', 1)).toBe('b');
    expect(moveSelection(keys, 'b', -1)).toBe('a');
    expect(moveSelection(keys, 'a', -1)).toBe('a');
    expect(moveSelection(keys, 'c', 1)).toBe('c');
    expect(moveSelection(keys, null, 1)).toBe('a');
    expect(moveSelection(keys, 'zzz', -1)).toBe('c');
    expect(moveSelection([], 'a', 1)).toBeNull();
  });
});
