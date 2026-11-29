import { describe, expect, it } from 'vitest';
import { isAffectedByChange, isCompatibleApiVersion, isHumanActor, isInteractiveTarget, isPaletteHotkey, isTypingTarget } from './predicates';

describe('isCompatibleApiVersion', () => {
  it('The server speaks an incompatible API version', () => {
    expect(isCompatibleApiVersion('v1')).toBe(true);
    expect(isCompatibleApiVersion('v2')).toBe(false);
  });
});

describe('isAffectedByChange', () => {
  it('A file changes on disk', () => {
    expect(isAffectedByChange([{ _id: 'showNode', path: { ref: 'auth-retry-3fa' } }], ['auth-retry-3fa'])).toBe(true);
    expect(isAffectedByChange([{ _id: 'showNode', path: { ref: '3fa' } }], ['auth-retry-3fa'])).toBe(true);
    expect(isAffectedByChange([{ _id: 'showNode', path: { ref: 'other-1ab' } }], ['auth-retry-3fa'])).toBe(false);
    expect(isAffectedByChange([{ _id: 'listNodes' }], ['auth-retry-3fa'])).toBe(true);
    expect(isAffectedByChange([{ _id: 'status' }], ['auth-retry-3fa'])).toBe(false);
  });
});

describe('isPaletteHotkey', () => {
  it('Opening the palette', () => {
    const base = { key: 'k', metaKey: false, ctrlKey: false, altKey: false, shiftKey: false };
    expect(isPaletteHotkey({ ...base, metaKey: true })).toBe(true);
    expect(isPaletteHotkey({ ...base, ctrlKey: true, key: 'K' })).toBe(true);
    expect(isPaletteHotkey(base)).toBe(false);
    expect(isPaletteHotkey({ ...base, metaKey: true, shiftKey: true })).toBe(false);
    expect(isPaletteHotkey({ ...base, metaKey: true, key: 'j' })).toBe(false);
  });
});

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
