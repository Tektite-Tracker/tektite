import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import type { ListItem, ShowDoc } from '@/shared/api/generated/types.gen';
import { Button } from '@/shared/components/Button/Button';
import { CreateNodeDialog } from '@/domains/nodes/components/CreateNodeDialog';
import { NodeBody } from '@/domains/nodes/components/NodeBody';
import { SpecTree } from '@/domains/specs/components/SpecTree';
import { isGap, isOpenNode, isTicket } from '@/domains/specs/utils/predicates';
import { selectStatusCounts } from '@/domains/specs/utils/selectors';
import { toBlockedBy, toTree } from '@/domains/specs/utils/transforms';
import type { ApprovalState } from '@/domains/nodes/utils/selectors';
import styles from './Specs.module.scss';

type Props = { doc: ShowDoc; nodes: readonly ListItem[]; approvals: ReadonlyMap<string, ApprovalState> };

function Gaps({ nodes }: { nodes: readonly ListItem[] }) {
  const { t } = useLingui();
  const open = nodes.filter(isGap).filter(isOpenNode);
  return (
    <section className={styles.section} aria-label={t`Open gaps`}>
      <h2 className={styles.sectionTitle}>
        <Trans>Open gaps</Trans>
      </h2>
      {open.length === 0 ? (
        <p className={styles.muted}>
          <Trans>No open gaps</Trans>
        </p>
      ) : (
        <ul className={styles.list}>
          {open.map((gap) => (
            <li key={gap.ref}>
              <Link to="/nodes/$ref" params={{ ref: gap.ref }}>
                {gap.title}
              </Link>
              <span className={styles.meta}>
                {' '}
                {toBlockedBy(gap.ref, nodes)
                  .map((blocked) => blocked.title)
                  .join(', ') || t`Blocks nothing`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function StatusCounts({ nodes }: { nodes: readonly ListItem[] }) {
  const { t } = useLingui();
  const counts = selectStatusCounts(nodes.filter(isTicket).map((ticket) => ticket.status));
  return (
    <section className={styles.section} aria-label={t`Progress by status`}>
      <h2 className={styles.sectionTitle}>
        <Trans>Progress by status</Trans>
      </h2>
      {counts.length === 0 ? (
        <p className={styles.muted}>
          <Trans>No tickets yet</Trans>
        </p>
      ) : (
        <ul className={styles.list}>
          {counts.map((entry) => (
            <li key={entry.status}>
              {entry.status}: {entry.count}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function SpecOverview({ doc, nodes, approvals }: Props) {
  const { t } = useLingui();
  const [creating, setCreating] = useState<'plan' | 'ticket' | null>(null);
  const tree = toTree(doc.ref, nodes);

  return (
    <div className={styles.page}>
      <NodeBody doc={doc} />
      <div className={styles.actions}>
        <Button onPress={() => setCreating('plan')}>
          <Trans>New plan</Trans>
        </Button>
        <Button onPress={() => setCreating('ticket')}>
          <Trans>New ticket</Trans>
        </Button>
      </div>
      <CreateNodeDialog
        kind={creating ?? 'ticket'}
        open={creating !== null}
        onOpenChange={(open) => setCreating(open ? creating : null)}
        parent={doc.ref}
      />
      <section className={styles.section} aria-label={t`Plans and tickets`}>
        <h2 className={styles.sectionTitle}>
          <Trans>Plans and tickets</Trans>
        </h2>
        {tree.length === 0 ? (
          <p className={styles.muted}>
            <Trans>Nothing under this spec yet</Trans>
          </p>
        ) : (
          <SpecTree tree={tree} approvals={approvals} label={t`Plans and tickets`} />
        )}
      </section>
      <StatusCounts nodes={nodes} />
      <Gaps nodes={nodes} />
    </div>
  );
}
