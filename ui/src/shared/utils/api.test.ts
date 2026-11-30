import { describe, expect, it } from 'vitest';
import { isHumanActor, parseApiError } from './api';

describe('parseApiError', () => {
  it('A request fails', () => {
    expect(parseApiError({ kind: 'not_found', message: 'no such node', hint: 'check the ref' })).toEqual({
      kind: 'not_found',
      message: 'no such node',
      hint: 'check the ref',
      gates: [],
    });
    expect(parseApiError('boom').message).toBe('boom');
    expect(parseApiError(null)).toEqual({ kind: '', message: '', hint: '', gates: [] });
  });

  it('A policy gate refuses an action', () => {
    const parsed = parseApiError({
      kind: 'policy',
      message: 'completion gate failed',
      gates: [
        {
          name: 'evidence',
          rule: 'done-needs-evidence',
          reason: 'no evidence attached',
          blocks: 'done',
          items: ['ticket-a-3f1'],
          met: false,
        },
        { name: 'claim', rule: 'claimed', reason: '', blocks: 'done', met: true },
      ],
    });
    expect(parsed.gates).toHaveLength(2);
  });
});

describe('isHumanActor', () => {
  it('The server acts as a non-human actor', () => {
    expect(isHumanActor('human:ana')).toBe(true);
    expect(isHumanActor('agent:claude')).toBe(false);
    expect(isHumanActor('')).toBe(false);
  });
});
