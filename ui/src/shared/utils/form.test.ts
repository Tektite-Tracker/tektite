import * as z from 'zod';
import { describe, expect, it } from 'vitest';
import { fieldErrors, requiredText } from './form';

const schema = z.object({ reason: requiredText });

describe('form validation', () => {
  it('A reason is required', () => {
    expect(schema.safeParse({ reason: '  because  ' })).toMatchObject({ success: true, data: { reason: 'because' } });
    expect(fieldErrors(schema.safeParse({ reason: '   ' })).reason).toHaveLength(1);
    expect(fieldErrors(schema.safeParse({ reason: '' })).reason).toHaveLength(1);
    expect(fieldErrors(schema.safeParse({ reason: 'ok' }))).toEqual({});
  });
});
