import { describe, expect, it } from 'vitest';
import { selectHasAutomated, selectIsExpired } from './selectors';
import { toActorRows, toTouchedRefs } from './transforms';

const event = (id: string, type: string, actor: string, ref = 't1') => ({
  id,
  type,
  actor,
  ref,
  at: `2026-11-30T10:00:${id.padStart(2, '0')}Z`,
  kind: 'ticket',
  path: '',
});

const ticket = (ref: string, holder = '') =>
  ({
    ref,
    title: ref.toUpperCase(),
    claim: holder
      ? { holder, started_at: '2026-11-30T09:00:00Z', expires_at: '2026-11-30T11:00:00Z', live: true, ttl_seconds: 60 }
      : {},
  }) as never;

describe('agent rows', () => {
  it('Humans and automated actors', () => {
    const rows = toActorRows(
      [event('1', 'claim', 'human:ana'), event('2', 'claim', 'agent:claude/session-1', 't2')],
      [],
      [],
    );
    expect(rows.map((row) => [row.actor, row.human])).toEqual([
      ['agent:claude/session-1', false],
      ['human:ana', true],
    ]);
    expect(selectHasAutomated(rows)).toBe(true);
    expect(selectHasAutomated([{ human: true }])).toBe(false);
  });

  it('Grouping by actor', () => {
    const rows = toActorRows(
      [event('1', 'claim', 'agent:a')],
      [ticket('t1', 'agent:a'), ticket('t2', 'agent:a'), ticket('t3', 'agent:b')],
      [],
    );
    expect(rows.find((row) => row.actor === 'agent:a')?.leases.map((lease) => lease.ref)).toEqual(['t1', 't2']);
  });

  it('Recent notes', () => {
    const doc = {
      ref: 't1',
      title: 'T1',
      notes: [{ id: 'n1', actor: 'agent:a', at: '2026-11-30T10:00:00Z', body: 'one' }],
      evidence: [{ ref: 'e1', title: 'e', claim: 'works', actor: 'agent:a', at: '2026-11-30T10:01:00Z', exit_code: 0 }],
    } as never;
    const [row] = toActorRows([event('1', 'note', 'agent:a')], [], [doc]);
    expect(row?.notes[0]?.body).toBe('one');
    expect(row?.evidence[0]).toMatchObject({ claim: 'works', exitCode: 0 });
    expect(
      toTouchedRefs([event('1', 'note', 'agent:a'), event('2', 'attach', 'agent:a'), event('3', 'claim', 'agent:a')]),
    ).toEqual(['t1']);
  });

  it('Force-releasing a live lease', () => {
    const events = [event('3', 'release', 'human:ana'), event('1', 'claim', 'agent:a')];
    const row = toActorRows(events, [ticket('t1')], []).find((entry) => entry.actor === 'agent:a');
    expect(row?.released).toEqual([{ ref: 't1', title: 'T1', by: 'human:ana' }]);
  });

  it('Expired leases', () => {
    expect(selectIsExpired('2026-11-30T09:00:00Z', Date.parse('2026-11-30T10:00:00Z'))).toBe(true);
    expect(selectIsExpired('2026-11-30T11:00:00Z', Date.parse('2026-11-30T10:00:00Z'))).toBe(false);
  });

  it('An agent with no leases', () => {
    const [row] = toActorRows([event('1', 'claim', 'agent:a')], [ticket('t1')], []);
    expect(row?.leases).toEqual([]);
    expect(row?.lastAt).toBe('2026-11-30T10:00:01Z');
  });
});
