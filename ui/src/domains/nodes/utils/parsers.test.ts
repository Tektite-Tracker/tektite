import { describe, expect, it } from 'vitest';
import { parseGates, splitWikilinks } from './parsers';

const plain = (text: string) => ({ text, link: null });
const link = (text: string, target: string, label: string) => ({ text, link: { target, label } });

describe('splitWikilinks', () => {
  it('Wikilinks and typed links', () => {
    expect(splitWikilinks('see [[auth-retry-3fa]] now')).toEqual([
      plain('see '),
      link('[[auth-retry-3fa]]', 'auth-retry-3fa', 'auth-retry-3fa'),
      plain(' now'),
    ]);
    expect(splitWikilinks('[[a|label]] and [[b#part]]')).toEqual([
      link('[[a|label]]', 'a', 'label'),
      plain(' and '),
      link('[[b#part]]', 'b', 'b'),
    ]);
    expect(splitWikilinks('no links')).toEqual([plain('no links')]);
    expect(splitWikilinks('[[]]')).toEqual([plain('[[]]')]);
  });
});

describe('parseGates', () => {
  it('What is missing for done', () => {
    expect(
      parseGates([{ name: 'evidence', rule: 'r', met: false, reason: 'none', blocks: 'done', items: ['t-1'] }]),
    ).toEqual([{ name: 'evidence', rule: 'r', reason: 'none', blocks: 'done', items: ['t-1'], met: false }]);
    expect(parseGates(null)).toEqual([]);
  });
});
