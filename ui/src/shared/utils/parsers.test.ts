import { describe, expect, it } from 'vitest';
import { parseApiError, parseChange } from './parsers';

describe('parseChange', () => {
  it('A file changes on disk', () => {
    expect(parseChange('{"refs":["a-1"],"changed":["event"]}')).toEqual({ refs: ['a-1'], changed: ['event'] });
    expect(parseChange('not json')).toEqual({ refs: [], changed: [] });
    expect(parseChange('{"refs":"a-1"}')).toEqual({ refs: [], changed: [] });
  });
});

describe('parseApiError', () => {
  it('A request fails', () => {
    expect(parseApiError({ kind: 'not_found', message: 'no such node', hint: 'check the ref' })).toEqual({ kind: 'not_found', message: 'no such node', hint: 'check the ref', gates: [] });
    expect(parseApiError('boom').message).toBe('boom');
    expect(parseApiError(null)).toEqual({ kind: '', message: '', hint: '', gates: [] });
  });

  it('A policy gate refuses an action', () => {
    const parsed = parseApiError({
      kind: 'policy',
      message: 'completion gate failed',
      gates: [{ name: 'evidence', rule: 'done-needs-evidence', reason: 'no evidence attached', blocks: 'done', items: ['ticket-a-3f1'], met: false }, { name: 'claim', met: true }],
    });
    expect(parsed.gates).toHaveLength(2);
    expect(parsed.gates[0]).toEqual({ name: 'evidence', rule: 'done-needs-evidence', reason: 'no evidence attached', blocks: 'done', items: ['ticket-a-3f1'], met: false });
  });
});
