import { describe, expect, it } from 'vitest';
import { filterEvidence } from './filters';
import { selectFiles, selectIsCurrentCommit, selectOutputPreview, selectResult } from './selectors';
import { toEvidenceRows, toStaleByRef } from './transforms';

const item = (ref: string, exit: number | null) => ({
  ref,
  title: ref,
  claim: ref,
  actor: 'a',
  at: '2026-11-30T10:00:00Z',
  commit: 'abc1234',
  dirty: false,
  command: 'go test',
  exit_code: exit,
  attachments: [],
});

const ticket = (ref: string, evidence: ReturnType<typeof item>[]) =>
  ({ ref, title: ref, ancestors: ['s1'], evidence }) as never;

describe('evidence', () => {
  it('Passing and failing', () => {
    expect(selectResult(0)).toBe('passing');
    expect(selectResult(2)).toBe('failing');
    expect(selectResult(null)).toBe('unknown');
  });

  it('Filtering', () => {
    const rows = toEvidenceRows(
      [ticket('t1', [item('e1', 0), item('e2', 1)]), ticket('t2', [item('e3', 0)])],
      new Map(),
    );
    expect(filterEvidence(rows, { result: 'failing' }).map((row) => row.key)).toEqual(['e2']);
    expect(filterEvidence(rows, { ticket: 't2' }).map((row) => row.key)).toEqual(['e3']);
    expect(filterEvidence(rows, { spec: 's1' })).toHaveLength(3);
    expect(filterEvidence(rows, { spec: 'other' })).toHaveLength(0);
  });

  it('Evidence outdated by later commits', () => {
    const stale = toStaleByRef([
      {
        code: 'TKT-W115',
        evidence: 'e1',
        commits: ['c1'],
        files: ['a.go'],
        severity: 'warning',
        path: '',
        line: 0,
        message: '',
      },
      { code: 'OTHER', evidence: 'e2', severity: 'warning', path: '', line: 0, message: '' },
    ]);
    expect([...stale.keys()]).toEqual(['e1']);
    const rows = toEvidenceRows([ticket('t1', [item('e1', 0), item('e2', 0)])], stale);
    expect(rows.map((row) => row.stale !== null)).toEqual([true, false]);
  });

  it('Evidence that lists no files', () => {
    expect(selectFiles({})).toEqual([]);
    expect(selectFiles({ files: ['a.go', 3] })).toEqual(['a.go']);
  });

  it('Output', () => {
    expect(selectOutputPreview('a\nb\nc', 2)).toEqual({ shown: 'a\nb', collapsed: true });
    expect(selectOutputPreview('a\nb', 2)).toEqual({ shown: 'a\nb', collapsed: false });
  });

  it('Commit', () => {
    expect(selectIsCurrentCommit('abc1234ff', 'abc1234')).toBe(true);
    expect(selectIsCurrentCommit('def', 'abc1234')).toBe(false);
    expect(selectIsCurrentCommit('', 'abc')).toBe(false);
  });
});
