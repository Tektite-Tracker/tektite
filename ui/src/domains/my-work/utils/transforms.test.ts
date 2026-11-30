import { describe, expect, it } from 'vitest';
import { hasActiveWork, toWorkGroups } from './transforms';

const lease = (holder: string) => ({ holder, expires_at: holder ? '2026-11-30T12:30:00Z' : '' });
const node = (ref: string, holder = '', status = 'active') => ({
  ref,
  title: ref,
  kind: 'ticket',
  status,
  claim: lease(holder),
});

describe('toWorkGroups', () => {
  it('Work I hold', () => {
    const groups = toWorkGroups({
      nodes: [node('a', 'human:me'), node('b', 'agent:x')],
      events: [],
      next: [],
      actor: 'human:me',
    });
    expect(groups.find((group) => group.id === 'mine')?.items.map((row) => row.ref)).toEqual(['a']);
  });

  it('Work agents hold', () => {
    const groups = toWorkGroups({
      nodes: [node('a', 'human:me'), node('b', 'agent:x')],
      events: [],
      next: [],
      actor: 'human:me',
    });
    expect(groups.find((group) => group.id === 'agents')?.items.map((row) => [row.ref, row.holder])).toEqual([
      ['b', 'agent:x'],
    ]);
  });

  it('Recently touched by me', () => {
    const events = [
      { ref: 'a', type: 'note', at: '2026-11-30T10:00:00Z' },
      { ref: 'b', type: 'set-status', at: '2026-11-30T11:00:00Z' },
      { ref: 'a', type: 'claim', at: '2026-11-30T11:30:00Z' },
      { ref: 'gone', type: 'note', at: '2026-11-30T11:40:00Z' },
    ];
    const groups = toWorkGroups({ nodes: [node('a'), node('b')], events, next: [], actor: 'human:me' });
    expect(groups.find((group) => group.id === 'recent')?.items.map((row) => row.ref)).toEqual(['b', 'a']);
  });

  it('Claiming a ticket', () => {
    const groups = toWorkGroups({
      nodes: [node('a', 'agent:x'), node('b')],
      events: [],
      next: [
        { ref: 'a', title: 'a', kind: 'ticket', status: 'open' },
        { ref: 'b', title: 'b', kind: 'ticket', status: 'open' },
      ],
      actor: 'human:me',
    });
    expect(groups.find((group) => group.id === 'next')?.items.map((row) => row.ref)).toEqual(['b']);
  });

  it('No active work', () => {
    expect(
      hasActiveWork(
        toWorkGroups({
          nodes: [node('a', '', 'done')],
          events: [],
          next: [{ ref: 'z', title: 'z', kind: 'ticket', status: 'open' }],
          actor: 'human:me',
        }),
      ),
    ).toBe(false);
    expect(
      hasActiveWork(toWorkGroups({ nodes: [node('a', 'agent:x')], events: [], next: [], actor: 'human:me' })),
    ).toBe(true);
  });
});
