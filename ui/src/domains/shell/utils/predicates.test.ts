import { describe, expect, it } from 'vitest';
import { isCompatibleApiVersion, isPaletteHotkey } from './predicates';

describe('isCompatibleApiVersion', () => {
  it('The server speaks an incompatible API version', () => {
    expect(isCompatibleApiVersion('v1')).toBe(true);
    expect(isCompatibleApiVersion('v2')).toBe(false);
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
