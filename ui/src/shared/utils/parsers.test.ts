import { describe, expect, it } from 'vitest';
import { parseApiError, parseGates, parseChange, parseSettings, parseUnifiedDiff, splitWikilinks } from './parsers';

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

describe('splitWikilinks', () => {
  it('Wikilinks and typed links', () => {
    expect(splitWikilinks('see [[auth-retry-3fa]] now')).toEqual([{ text: 'see ' }, { target: 'auth-retry-3fa', label: 'auth-retry-3fa' }, { text: ' now' }]);
    expect(splitWikilinks('[[a|label]] and [[b#part]]')).toEqual([{ target: 'a', label: 'label' }, { text: ' and ' }, { target: 'b', label: 'b' }]);
    expect(splitWikilinks('no links')).toEqual([{ text: 'no links' }]);
    expect(splitWikilinks('[[]]')).toEqual([{ text: '[[]]' }]);
  });
});

describe('parseUnifiedDiff', () => {
  it('Comparing two revisions', () => {
    const diff = '--- revision 1\n+++ revision 2\n@@ -1,2 +1,2 @@\n keep\n-old\n+new\n';
    expect(parseUnifiedDiff(diff)).toEqual([
      { kind: 'meta', text: '--- revision 1' },
      { kind: 'meta', text: '+++ revision 2' },
      { kind: 'hunk', text: '@@ -1,2 +1,2 @@' },
      { kind: 'context', text: 'keep' },
      { kind: 'remove', text: 'old' },
      { kind: 'add', text: 'new' },
    ]);
    expect(parseUnifiedDiff('@@ -1 +1 @@\n----\n++++')).toEqual([{ kind: 'hunk', text: '@@ -1 +1 @@' }, { kind: 'remove', text: '---' }, { kind: 'add', text: '+++' }]);
    expect(parseUnifiedDiff('')).toEqual([]);
  });
});

describe('parseSettings', () => {
  it('Choosing a theme', () => {
    expect(parseSettings(null)).toEqual({ theme: 'system', density: 'comfortable', locale: 'en' });
    expect(parseSettings('{"theme":"dark","density":"compact","locale":"es"}')).toEqual({ theme: 'dark', density: 'compact', locale: 'es' });
  });

  it('Choosing a language', () => {
    expect(parseSettings('{"theme":"neon","locale":"fr"}')).toEqual({ theme: 'system', density: 'comfortable', locale: 'en' });
    expect(parseSettings('not json')).toEqual({ theme: 'system', density: 'comfortable', locale: 'en' });
    expect(parseSettings('[1]')).toEqual({ theme: 'system', density: 'comfortable', locale: 'en' });
  });
});

describe('parseGates', () => {
  it('What is missing for done', () => {
    expect(parseGates([{ name: 'evidence', met: false, reason: 'none', items: ['t-1'] }])).toEqual([{ name: 'evidence', rule: '', reason: 'none', blocks: '', items: ['t-1'], met: false }]);
    expect(parseGates(null)).toEqual([]);
  });
});
