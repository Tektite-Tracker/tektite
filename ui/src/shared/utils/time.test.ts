import { describe, expect, it } from 'vitest';
import { formatElapsed, formatTimeLeft } from './time';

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

describe('formatElapsed', () => {
  it('A row summary', () => {
    expect(formatElapsed('2026-11-30T11:59:40Z', now)).toBe('<1m');
    expect(formatElapsed('2026-11-30T11:30:00Z', now)).toBe('30m');
    expect(formatElapsed('2026-11-30T07:00:00Z', now)).toBe('5h');
    expect(formatElapsed('2026-11-27T12:00:00Z', now)).toBe('3d');
    expect(formatElapsed(undefined, now)).toBe('');
    expect(formatElapsed('not a date', now)).toBe('');
  });
});
