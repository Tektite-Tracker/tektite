import { isLeased, isOpenWork } from './predicates';

export type WorkNode = {
  ref: string;
  title: string;
  kind: string;
  status: string;
  claim: { holder: string; expires_at: string } | null | undefined;
};
export type WorkEvent = { ref: string; type: string; at: string };
export type NextNode = { ref: string; title: string; kind: string; status: string };

export type WorkGroupId = 'mine' | 'agents' | 'recent' | 'next';
export type WorkRow = {
  key: string;
  group: WorkGroupId;
  ref: string;
  title: string;
  kind: string;
  status: string;
  holder: string;
  expiresAt: string;
};
export type WorkGroup = { id: WorkGroupId; items: WorkRow[] };

const touchTypes = ['note', 'set-status'];

type Input = {
  nodes: ReadonlyArray<WorkNode>;
  events: ReadonlyArray<WorkEvent>;
  next: ReadonlyArray<NextNode>;
  actor: string;
};

const row = (group: WorkGroupId, node: WorkNode | NextNode): WorkRow => ({
  key: `${group}:${node.ref}`,
  group,
  ref: node.ref,
  title: node.title,
  kind: node.kind,
  status: node.status,
  holder: 'claim' in node ? (node.claim?.holder ?? '') : '',
  expiresAt: 'claim' in node ? (node.claim?.expires_at ?? '') : '',
});

export const toWorkGroups = ({ nodes, events, next, actor }: Input): WorkGroup[] => {
  const open = nodes.filter((node) => isOpenWork(node.status));
  const byRef = new Map(open.map((node) => [node.ref, node]));
  const mine = open.filter((node) => isLeased(node.claim) && node.claim?.holder === actor);
  const agents = open.filter((node) => isLeased(node.claim) && node.claim?.holder !== actor);
  const recentRefs = [
    ...new Set(
      events
        .filter((event) => touchTypes.includes(event.type))
        .sort((a, b) => b.at.localeCompare(a.at))
        .map((event) => event.ref),
    ),
  ];
  const recent = recentRefs.flatMap((ref) => byRef.get(ref) ?? []);
  const nextUp = next.filter((node) => !isLeased(byRef.get(node.ref)?.claim));

  const groups: WorkGroup[] = [
    { id: 'mine', items: mine.map((node) => row('mine', node)) },
    { id: 'agents', items: agents.map((node) => row('agents', node)) },
    { id: 'recent', items: recent.map((node) => row('recent', node)) },
    { id: 'next', items: nextUp.map((node) => row('next', node)) },
  ];
  return groups.filter((group) => group.items.length > 0);
};

export const hasActiveWork = (groups: ReadonlyArray<WorkGroup>) => groups.some((group) => group.id !== 'next');
