import { describe, expect, it } from 'vitest';
import { isLeaseLive } from './predicates';

const now = Date.parse('2026-11-30T12:00:00Z');

describe('isLeaseLive', () => {
  it('Claiming a ticket someone else holds', () => {
    expect(isLeaseLive({ holder: 'agent:a', expires_at: '2026-11-30T12:05:00Z' }, now)).toBe(true);
  });

  it('An expired lease', () => {
    expect(isLeaseLive({ holder: 'agent:a', expires_at: '2026-11-30T11:00:00Z' }, now)).toBe(false);
    expect(isLeaseLive({ holder: '', expires_at: '' }, now)).toBe(false);
  });
});
