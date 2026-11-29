import { describe, expect, it } from 'vitest';
import { selectKindIcon, selectLeaseIcon, selectPriorityIcon, selectStatusIcon } from './selectors';

describe('icon selectors', () => {
  it('picks an icon for every status, priority, kind and lease state', () => {
    expect(selectStatusIcon('review')).toBe('status-review');
    expect(selectPriorityIcon('critical')).toBe('priority-critical');
    expect(selectKindIcon('decision')).toBe('kind-decision');
    expect(selectLeaseIcon(true)).toBe('lease-claimed');
    expect(selectLeaseIcon(false)).toBe('lease-free');
  });

  it('falls back for values the server adds later', () => {
    expect(selectStatusIcon('paused')).toBe('status-open');
    expect(selectPriorityIcon('urgent')).toBe('priority-medium');
    expect(selectKindIcon('epic')).toBe('kind-ticket');
  });
});
