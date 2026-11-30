import { describe, expect, it } from 'vitest';
import { filterByQuery } from './filters';

const items = [
  { label: 'Retry policy', keywords: ['policy-1ab'] },
  { label: 'Go to Health' },
  { label: 'Retry failed uploads', keywords: ['retry-failed-uploads-zst'] },
  { label: 'Inbox' },
];

describe('filterByQuery', () => {
  it('Finding a node', () => {
    expect(filterByQuery(items, 'retry').map((item) => item.label)).toEqual(['Retry policy', 'Retry failed uploads']);
    expect(filterByQuery(items, 'zst').map((item) => item.label)).toEqual(['Retry failed uploads']);
    expect(filterByQuery(items, 'retry up').map((item) => item.label)).toEqual(['Retry failed uploads']);
  });

  it('Going to a screen', () => {
    expect(filterByQuery(items, 'health').map((item) => item.label)).toEqual(['Go to Health']);
    expect(filterByQuery(items, 'HEALTH')).toHaveLength(1);
  });

  it('Opening the palette', () => {
    expect(filterByQuery(items, '')).toHaveLength(4);
    expect(filterByQuery(items, 'nothing')).toEqual([]);
    expect(filterByQuery(items, '', 2)).toHaveLength(2);
  });
});
