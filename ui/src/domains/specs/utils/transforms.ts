import { isGap, isOpenNode, isPlan, isTicket } from './predicates';
import { selectProgress, type Progress } from './selectors';

type Node = { ref: string; kind: string; status: string; parent: string; title: string };

export type SpecRollup<T extends Node> = {
  spec: T;
  progress: Progress;
  openGaps: number;
  awaiting: number;
};

const maxDepth = 32;

const specOf = (node: Node, byRef: ReadonlyMap<string, Node>): string | null => {
  let current: Node | undefined = node;
  let depth = 0;
  while (current && current.kind !== 'spec' && depth < maxDepth) {
    current = byRef.get(current.parent);
    depth += 1;
  }
  return current && current.kind === 'spec' ? current.ref : null;
};

export const toSpecRollups = <T extends Node>(nodes: readonly T[], awaiting: ReadonlySet<string>): SpecRollup<T>[] => {
  const byRef = new Map(nodes.map((node) => [node.ref, node]));
  const owned = new Map<string, T[]>();
  for (const node of nodes) {
    const owner = specOf(node, byRef);
    if (owner !== null && owner !== node.ref) owned.set(owner, [...(owned.get(owner) ?? []), node]);
  }
  return nodes
    .filter((node) => node.kind === 'spec')
    .map((spec) => {
      const children = owned.get(spec.ref) ?? [];
      return {
        spec,
        progress: selectProgress(children.filter(isTicket).map((ticket) => ticket.status)),
        openGaps: children.filter(isGap).filter(isOpenNode).length,
        awaiting: children.filter(isPlan).filter((plan) => awaiting.has(plan.ref)).length,
      };
    });
};

export type TreeNode<T extends Node> = { node: T; children: TreeNode<T>[] };

export const toTree = <T extends Node>(root: string, nodes: readonly T[]): TreeNode<T>[] => {
  const childrenOf = (parent: string, depth: number): TreeNode<T>[] =>
    depth >= maxDepth
      ? []
      : nodes
          .filter((node) => node.parent === parent && (isPlan(node) || isTicket(node)))
          .map((node) => ({ node, children: childrenOf(node.ref, depth + 1) }));
  return childrenOf(root, 0);
};

export const toBlockedBy = <T extends { ref: string; title: string; blocked_by?: readonly string[] | null }>(
  gap: string,
  nodes: readonly T[],
): T[] => nodes.filter((node) => (node.blocked_by ?? []).includes(gap));
