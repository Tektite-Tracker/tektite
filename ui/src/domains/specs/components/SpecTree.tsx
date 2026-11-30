import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { Icon } from '@/shared/components/Icon/Icon';
import { selectKindIcon, selectStatusIcon, type ApprovalState } from '@/domains/nodes/utils/selectors';
import type { TreeNode } from '@/domains/specs/utils/transforms';
import styles from './Specs.module.scss';

type Approvals = ReadonlyMap<string, ApprovalState>;

function Approval({ state }: { state: ApprovalState | undefined }) {
  const revision = state?.approval?.revision ?? 0;
  return state === undefined ? null : state.approved ? (
    <span className={styles.ok}>
      <Trans>Approved at revision {revision}</Trans>
    </span>
  ) : (
    <span className={styles.warn}>
      <Trans>Awaiting approval</Trans>
    </span>
  );
}

function Branch({ entry, approvals }: { entry: TreeNode<ListItem>; approvals: Approvals }) {
  const { node } = entry;
  return (
    <li>
      <span className={styles.row}>
        <Icon name={selectKindIcon(node.kind)} label={node.kind} />
        <Icon name={selectStatusIcon(node.status)} label={node.status} />
        <Link to="/nodes/$ref" params={{ ref: node.ref }} className={styles.title}>
          {node.title}
        </Link>
        {node.kind === 'plan' ? <Approval state={approvals.get(node.ref)} /> : null}
      </span>
      {entry.children.length > 0 ? (
        <ul>
          {entry.children.map((child) => (
            <Branch key={child.node.ref} entry={child} approvals={approvals} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function SpecTree({
  tree,
  approvals,
  label,
}: {
  tree: readonly TreeNode<ListItem>[];
  approvals: Approvals;
  label: string;
}) {
  return (
    <ul className={styles.tree} aria-label={label}>
      {tree.map((entry) => (
        <Branch key={entry.node.ref} entry={entry} approvals={approvals} />
      ))}
    </ul>
  );
}
