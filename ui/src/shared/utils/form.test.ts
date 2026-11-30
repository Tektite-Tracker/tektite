import * as z from 'zod';
import { beforeAll, describe, expect, it } from 'vitest';
import { i18n } from '@/shared/i18n/i18n';
import {
  blankToUndefined,
  fieldErrors,
  joinList,
  nonEmpty,
  parseTextForm,
  requiredText,
  selectFieldMessage,
  splitList,
} from './form';

beforeAll(() => {
  i18n.loadAndActivate({ locale: 'en', messages: {} });
});

const schema = z.object({ reason: requiredText });

describe('form validation', () => {
  it('A reason is required', () => {
    expect(schema.safeParse({ reason: '  because  ' })).toMatchObject({ success: true, data: { reason: 'because' } });
    expect(fieldErrors(schema.safeParse({ reason: '   ' })).reason).toHaveLength(1);
    expect(fieldErrors(schema.safeParse({ reason: '' })).reason).toHaveLength(1);
    expect(fieldErrors(schema.safeParse({ reason: 'ok' }))).toEqual({});
  });
});

describe('text form', () => {
  it('A value is required', () => {
    expect(parseTextForm({ text: ' hi ' })).toBe('hi');
    expect(parseTextForm({ text: ' ' })).toBeNull();
    expect(parseTextForm({})).toBeNull();
    expect(selectFieldMessage([{ message: 'a' }, 'raw', { message: 'b' }])).toBe('a, b');
    expect(selectFieldMessage([])).toBeUndefined();
  });
});

describe('filter values', () => {
  it('Filtering', () => {
    expect(blankToUndefined('  ')).toBeUndefined();
    expect(blankToUndefined(' s1 ')).toBe('s1');
    expect(splitList('a, b,,c')).toEqual(['a', 'b', 'c']);
    expect(splitList(' , ')).toBeUndefined();
    expect(joinList(['a', 'b'])).toBe('a,b');
    expect(joinList(undefined)).toBe('');
    expect(nonEmpty([])).toBeUndefined();
    expect(nonEmpty(['x'])).toEqual(['x']);
  });
});
