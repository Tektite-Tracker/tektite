import { describe, expect, it } from 'vitest';
import { parseRequiredText } from './string';

describe('parseRequiredText', () => {
  it('A reason is required', () => {
    expect(parseRequiredText('  because  ')).toBe('because');
    expect(parseRequiredText('   ')).toBeNull();
    expect(parseRequiredText('')).toBeNull();
  });
});
