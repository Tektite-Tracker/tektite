import { describe, expect, it } from 'vitest';
import { formatWaiting } from './formatters';

const now = Date.parse('2026-11-30T12:00:00Z');

describe('formatWaiting', () => {
  it('A row summary', () => {
    expect(formatWaiting('2026-11-30T11:59:40Z', now)).toBe('<1m');
    expect(formatWaiting('2026-11-30T11:30:00Z', now)).toBe('30m');
    expect(formatWaiting('2026-11-30T07:00:00Z', now)).toBe('5h');
    expect(formatWaiting('2026-11-27T12:00:00Z', now)).toBe('3d');
    expect(formatWaiting(undefined, now)).toBe('');
    expect(formatWaiting('not a date', now)).toBe('');
  });
});
