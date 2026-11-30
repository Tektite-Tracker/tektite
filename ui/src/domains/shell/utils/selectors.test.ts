import { describe, expect, it } from 'vitest';
import { selectActiveSection } from './selectors';

describe('selectActiveSection', () => {
  const sections = [
    { id: 'dashboard', tabs: [{ to: '/board' }, { to: '/inbox' }] },
    { id: 'specs', tabs: [{ to: '/specs' }, { to: '/gaps' }] },
  ];

  it('Each tab belongs to its section', () => {
    expect(selectActiveSection('/inbox', sections)?.id).toBe('dashboard');
    expect(selectActiveSection('/specs/roadmap-grv', sections)?.id).toBe('specs');
  });

  it('A path outside every section has no active section', () => {
    expect(selectActiveSection('/nodes/x', sections)).toBeUndefined();
  });
});
