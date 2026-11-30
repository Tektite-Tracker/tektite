import { describe, expect, it } from 'vitest';
import { parseReleaseForm } from './parsers';

describe('parseReleaseForm', () => {
  it('A reason is required', () => {
    expect(parseReleaseForm({ reason: ' stuck ' })).toMatchObject({ success: true, data: { reason: 'stuck' } });
    expect(parseReleaseForm({ reason: ' ' }).success).toBe(false);
  });
});
