import { describe, expect, it } from 'vitest';
import { parseChange, parseCollapsed, parseSettings } from './parsers';

describe('parseChange', () => {
  it('A file changes on disk', () => {
    expect(parseChange('{"refs":["a-1"],"changed":["event"]}')).toEqual({ refs: ['a-1'], changed: ['event'] });
    expect(parseChange('not json')).toEqual({ refs: [], changed: [] });
    expect(parseChange('{"refs":"a-1"}')).toEqual({ refs: [], changed: [] });
  });
});

describe('parseSettings', () => {
  it('Choosing a theme', () => {
    expect(parseSettings(null)).toEqual({ theme: 'system', density: 'comfortable', locale: 'en' });
    expect(parseSettings('{"theme":"dark","density":"compact","locale":"es"}')).toEqual({
      theme: 'dark',
      density: 'compact',
      locale: 'es',
    });
  });

  it('Choosing a language', () => {
    expect(parseSettings('{"theme":"neon","locale":"fr"}')).toEqual({
      theme: 'system',
      density: 'comfortable',
      locale: 'en',
    });
    expect(parseSettings('not json')).toEqual({ theme: 'system', density: 'comfortable', locale: 'en' });
    expect(parseSettings('[1]')).toEqual({ theme: 'system', density: 'comfortable', locale: 'en' });
  });
});

describe('parseCollapsed', () => {
  it('The sidebar collapses', () => {
    expect(parseCollapsed('true')).toBe(true);
    expect(parseCollapsed('false')).toBe(false);
    expect(parseCollapsed('yes')).toBe(false);
    expect(parseCollapsed(null)).toBe(false);
  });
});
