import type { EventItem, ListItem, ShowDoc } from '@/shared/api/generated/types.gen';
import { isHumanActor } from '@/shared/utils/api';

const latest = 3;

export type Lease = { ref: string; title: string; startedAt: string; expiresAt: string };
export type NoteEntry = { id: string; ref: string; title: string; at: string; body: string };
export type EvidenceEntry = { ref: string; ticket: string; claim: string; at: string; exitCode: number | null };
export type Released = { ref: string; title: string; by: string };

export type ActorRow = {
  actor: string;
  human: boolean;
  lastAt: string;
  leases: Lease[];
  notes: NoteEntry[];
  evidence: EvidenceEntry[];
  released: Released[];
};

const byNewest = (a: { at: string }, b: { at: string }) => b.at.localeCompare(a.at);

const releasedByHuman = (
  actor: string,
  events: ReadonlyArray<EventItem>,
  held: ReadonlySet<string>,
  titles: ReadonlyMap<string, string>,
): Released[] => {
  const claims = new Map<string, string>();
  for (const event of events) {
    if (event.type === 'claim' && event.actor === actor && !claims.has(event.ref)) claims.set(event.ref, event.id);
  }
  return [...claims.entries()].flatMap(([ref, claimId]) => {
    const release = events.find(
      (event) =>
        event.type === 'release' &&
        event.ref === ref &&
        event.id > claimId &&
        isHumanActor(event.actor) &&
        event.actor !== actor,
    );
    return release && !held.has(ref) ? [{ ref, title: titles.get(ref) ?? ref, by: release.actor }] : [];
  });
};

export const toActorRows = (
  events: ReadonlyArray<EventItem>,
  tickets: ReadonlyArray<ListItem>,
  docs: ReadonlyArray<ShowDoc>,
): ActorRow[] => {
  const titles = new Map(tickets.map((ticket) => [ticket.ref, ticket.title]));
  const holders = tickets.filter((ticket) => ticket.claim?.holder);
  const actors = [...new Set([...events.map((event) => event.actor), ...holders.map((ticket) => ticket.claim.holder)])];
  return actors
    .map((actor) => {
      const leases = holders
        .filter((ticket) => ticket.claim.holder === actor)
        .map((ticket) => ({
          ref: ticket.ref,
          title: ticket.title,
          startedAt: ticket.claim.started_at,
          expiresAt: ticket.claim.expires_at,
        }));
      const held = new Set(leases.map((lease) => lease.ref));
      return {
        actor,
        human: isHumanActor(actor),
        lastAt:
          events
            .filter((event) => event.actor === actor)
            .map((event) => event.at)
            .sort()
            .at(-1) ?? '',
        leases,
        notes: docs
          .flatMap((doc) =>
            (doc.notes ?? [])
              .filter((note) => note.actor === actor)
              .map((note) => ({ id: note.id, ref: doc.ref, title: doc.title, at: note.at, body: note.body })),
          )
          .sort(byNewest)
          .slice(0, latest),
        evidence: docs
          .flatMap((doc) =>
            (doc.evidence ?? [])
              .filter((item) => item.actor === actor)
              .map((item) => ({
                ref: item.ref,
                ticket: doc.title,
                claim: item.claim || item.title,
                at: item.at,
                exitCode: item.exit_code ?? null,
              })),
          )
          .sort(byNewest)
          .slice(0, latest),
        released: releasedByHuman(actor, events, held, titles),
      };
    })
    .sort((a, b) => Number(a.human) - Number(b.human) || b.lastAt.localeCompare(a.lastAt));
};

export const toTouchedRefs = (events: ReadonlyArray<EventItem>): string[] => [
  ...new Set(events.filter((event) => event.type === 'note' || event.type === 'attach').map((event) => event.ref)),
];
