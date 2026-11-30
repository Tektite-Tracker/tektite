import { describe, expect, it } from 'vitest';
import { isAffectedByChange, isHumanActor, parseApiError, parseTouchedRefs } from './api';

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

describe('isAffectedByChange', () => {
  it('A file changes on disk', () => {
    expect(isAffectedByChange([{ _id: 'showNode', path: { ref: 'auth-retry-3fa' } }], ['auth-retry-3fa'])).toBe(true);
    expect(isAffectedByChange([{ _id: 'showNode', path: { ref: '3fa' } }], ['auth-retry-3fa'])).toBe(true);
    expect(isAffectedByChange([{ _id: 'showNode', path: { ref: 'other-1ab' } }], ['auth-retry-3fa'])).toBe(false);
    expect(isAffectedByChange([{ _id: 'listNodes' }], ['auth-retry-3fa'])).toBe(true);
    expect(isAffectedByChange([{ _id: 'status' }], ['auth-retry-3fa'])).toBe(false);
  });
});

describe('parseTouchedRefs', () => {
  it('A mutation succeeds', () => {
    expect(parseTouchedRefs({ path: { ref: 'a-1' }, body: { target: 'b-2', rel: 'blocks' } })).toEqual(['a-1', 'b-2']);
    expect(parseTouchedRefs({ path: { ref: 'a-1' }, body: { status: 'done' } })).toEqual(['a-1']);
    expect(parseTouchedRefs({ body: { kind: 'ticket', parent: 'p-1' } })).toEqual(['p-1']);
    expect(parseTouchedRefs(undefined)).toEqual([]);
  });
});
