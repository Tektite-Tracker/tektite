import type { EvidenceItem, Problem, ShowDoc } from '@/shared/api/generated/types.gen';
import { selectResult } from './selectors';

export const staleCode = 'TKT-W115';

export type Stale = { commits: readonly string[]; files: readonly string[] };

export type EvidenceRow = {
  key: string;
  item: EvidenceItem;
  ticket: { ref: string; title: string };
  specs: readonly string[];
  result: 'passing' | 'failing' | 'unknown';
  stale: Stale | null;
};

export const toStaleByRef = (problems: ReadonlyArray<Problem> | null | undefined): ReadonlyMap<string, Stale> =>
  new Map(
    (problems ?? [])
      .filter((problem) => problem.code === staleCode && problem.evidence)
      .map((problem) => [problem.evidence as string, { commits: problem.commits ?? [], files: problem.files ?? [] }]),
  );

export const toEvidenceRows = (tickets: ReadonlyArray<ShowDoc>, stale: ReadonlyMap<string, Stale>): EvidenceRow[] =>
  tickets.flatMap((ticket) =>
    (ticket.evidence ?? []).map((item) => ({
      key: item.ref,
      item,
      ticket: { ref: ticket.ref, title: ticket.title },
      specs: ticket.ancestors ?? [],
      result: selectResult(item.exit_code),
      stale: stale.get(item.ref) ?? null,
    })),
  );
