import { describe, expect, it } from 'vitest';
import { formatTimeLeft } from './formatters';

const now = Date.parse('2026-11-30T12:00:00Z');

describe('formatTimeLeft', () => {
  it('A lease countdown', () => {
    expect(formatTimeLeft('2026-11-30T12:10:00Z', now)).toBe('10:00');
    expect(formatTimeLeft('2026-11-30T12:09:55Z', now)).toBe('9:55');
    expect(formatTimeLeft('2026-11-30T13:30:00Z', now)).toBe('1h 30m');
  });

  it('An expired lease', () => {
    expect(formatTimeLeft('2026-11-30T11:59:59Z', now)).toBe('');
    expect(formatTimeLeft('', now)).toBe('');
  });
});
