import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { Icon } from '@/shared/components/Icon/Icon';
import { selectKindIcon, selectStatusIcon, type ApprovalState } from '@/domains/nodes/utils/selectors';
import type { TreeNode } from '@/domains/specs/utils/transforms';
import { Row } from '@/shared/components/Row/Row';
import { Text } from '@/shared/components/Text/Text';
import styles from './SpecTree.module.scss';

type Approvals = ReadonlyMap<string, ApprovalState>;

function Approval({ state }: { state: ApprovalState | undefined }) {
  const revision = state?.approval?.revision ?? 0;
  return state === undefined ? null : state.approved ? (
    <Text tone="success" size="sm">
      <Trans>Approved at revision {revision}</Trans>
    </Text>
  ) : (
    <Text tone="warning" size="sm">
      <Trans>Awaiting approval</Trans>
    </Text>
  );
}

function Branch({ entry, approvals }: { entry: TreeNode<ListItem>; approvals: Approvals }) {
  const { node } = entry;
  return (
    <li>
      <Row as="span">
        <Icon name={selectKindIcon(node.kind)} label={node.kind} />
        <Icon name={selectStatusIcon(node.status)} label={node.status} />
        <Text weight="medium" grow>
          <Link to="/nodes/$ref" params={{ ref: node.ref }}>
            {node.title}
          </Link>
        </Text>
        {node.kind === 'plan' ? <Approval state={approvals.get(node.ref)} /> : null}
      </Row>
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
