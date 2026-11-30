import { describe, expect, it } from 'vitest';
import { formatExitCode, formatTimestamp } from './formatters';

describe('node formatters', () => {
  it('Evidence tab', () => {
    expect(formatExitCode(0)).toBe('0');
    expect(formatExitCode(2)).toBe('2');
    expect(formatExitCode(null)).toBe('-');
  });

  it('History tab', () => {
    expect(formatTimestamp('not a date')).toBe('not a date');
    expect(formatTimestamp('2026-11-30T12:00:00Z')).not.toBe('2026-11-30T12:00:00Z');
  });
});
