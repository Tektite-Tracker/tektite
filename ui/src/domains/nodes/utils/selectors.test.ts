import { describe, expect, it } from 'vitest';
import {
  selectApprovalState,
  selectDefaultComparison,
  selectGapRows,
  selectKindIcon,
  selectLeaseIcon,
  selectOwnEvents,
  selectStatusIcon,
} from './selectors';

describe('selectGapRows', () => {
  it('Gaps tab', () => {
    const rows = selectGapRows(
      [
        { block: 'g1', closed: false, text: 'missing retry' },
        { block: 'g2', closed: true, text: 'timeout' },
      ],
      [
        { ref: 'gap-1', title: 'No upload timeout', status: 'open' },
        { ref: 'gap-2', title: 'Old gap', status: 'done' },
      ],
    );
    expect(rows.map((row) => [row.text, row.closed])).toEqual([
      ['missing retry', false],
      ['timeout', true],
      ['No upload timeout', false],
      ['Old gap', true],
    ]);
    expect(rows[2]?.ref).toBe('gap-1');
    expect(selectGapRows(null, undefined)).toEqual([]);
  });
});

describe('selectOwnEvents', () => {
  it('History tab', () => {
    expect(
      selectOwnEvents(
        [
          { ref: 'a', id: 1 },
          { ref: 'b', id: 2 },
          { ref: 'a', id: 3 },
        ],
        'a',
      ).map((event) => event.id),
    ).toEqual([1, 3]);
    expect(selectOwnEvents(null, 'a')).toEqual([]);
  });
});

describe('icon selectors', () => {
  it('picks an icon for every status, kind and lease state', () => {
    expect(selectStatusIcon('review')).toBe('status-review');
    expect(selectKindIcon('decision')).toBe('kind-decision');
    expect(selectLeaseIcon(true)).toBe('lease-claimed');
    expect(selectLeaseIcon(false)).toBe('lease-free');
  });

  it('falls back for values the server adds later', () => {
    expect(selectStatusIcon('paused')).toBe('status-open');
    expect(selectKindIcon('epic')).toBe('kind-ticket');
  });
});

describe('plan approval selectors', () => {
  const approvals = [{ actor: 'human:a', at: '2026-01-01T00:00:00Z', revision: 2 }];

  it('Approved', () => {
    expect(selectApprovalState(approvals, 2)).toEqual({ approved: true, voided: false, approval: approvals[0] });
  });

  it('A new revision voids the approval', () => {
    expect(selectApprovalState(approvals, 3)).toEqual({ approved: false, voided: true, approval: approvals[0] });
  });

  it('Approving a plan that was never revised', () => {
    expect(selectApprovalState([{ actor: 'human:a', at: '2026-01-01T00:00:00Z', revision: 1 }], 0).approved).toBe(true);
  });

  it('Not yet approved', () => {
    expect(selectApprovalState([], 1)).toEqual({ approved: false, voided: false, approval: null });
    expect(selectApprovalState(null, 1).approved).toBe(false);
  });

  it('Comparing with the approved revision', () => {
    expect(selectDefaultComparison([1, 2, 3, 4], approvals, 4)).toEqual({ from: 2, to: 4 });
    expect(selectDefaultComparison([1, 2, 3, 4], [], 4)).toEqual({ from: 3, to: 4 });
    expect(selectDefaultComparison([1], [], 1)).toBeNull();
  });
});
