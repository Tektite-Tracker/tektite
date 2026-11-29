import { describe, expect, it } from 'vitest';
import { parseChange } from './parsers';

describe('parseChange', () => {
  it('A file changes on disk', () => {
    expect(parseChange('{"refs":["a-1"],"changed":["event"]}')).toEqual({ refs: ['a-1'], changed: ['event'] });
    expect(parseChange('not json')).toEqual({ refs: [], changed: [] });
    expect(parseChange('{"refs":"a-1"}')).toEqual({ refs: [], changed: [] });
  });
});
