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
import { Stack } from '@/shared/components/Stack/Stack';
import { Text } from '@/shared/components/Text/Text';

type Props = { doc: ShowDoc; nodes: readonly ListItem[]; approvals: ReadonlyMap<string, ApprovalState> };

function Gaps({ nodes }: { nodes: readonly ListItem[] }) {
  const { t } = useLingui();
  const open = nodes.filter(isGap).filter(isOpenNode);
  return (
    <Stack as="section" gap={2} aria-label={t`Open gaps`}>
      <Text as="h2">
        <Trans>Open gaps</Trans>
      </Text>
      {open.length === 0 ? (
        <Text as="p" tone="muted">
          <Trans>No open gaps</Trans>
        </Text>
      ) : (
        <Stack as="ul" gap={1}>
          {open.map((gap) => (
            <li key={gap.ref}>
              <Link to="/nodes/$ref" params={{ ref: gap.ref }}>
                {gap.title}
              </Link>
              <Text tone="muted" size="sm">
                {' '}
                {toBlockedBy(gap.ref, nodes)
                  .map((blocked) => blocked.title)
                  .join(', ') || t`Blocks nothing`}
              </Text>
            </li>
          ))}
        </Stack>
      )}
    </Stack>
  );
}

function StatusCounts({ nodes }: { nodes: readonly ListItem[] }) {
  const { t } = useLingui();
  const counts = selectStatusCounts(nodes.filter(isTicket).map((ticket) => ticket.status));
  return (
    <Stack as="section" gap={2} aria-label={t`Progress by status`}>
      <Text as="h2">
        <Trans>Progress by status</Trans>
      </Text>
      {counts.length === 0 ? (
        <Text as="p" tone="muted">
          <Trans>No tickets yet</Trans>
        </Text>
      ) : (
        <Stack as="ul" gap={1}>
          {counts.map((entry) => (
            <li key={entry.status}>
              {entry.status}: {entry.count}
            </li>
          ))}
        </Stack>
      )}
    </Stack>
  );
}

export function SpecOverview({ doc, nodes, approvals }: Props) {
  const { t } = useLingui();
  const [creating, setCreating] = useState<'plan' | 'ticket' | null>(null);
  const tree = toTree(doc.ref, nodes);

  return (
    <Stack gap={5}>
      <NodeBody doc={doc} />
      <Stack start>
        <Button onPress={() => setCreating('plan')}>
          <Trans>New plan</Trans>
        </Button>
        <Button onPress={() => setCreating('ticket')}>
          <Trans>New ticket</Trans>
        </Button>
      </Stack>
      <CreateNodeDialog
        kind={creating ?? 'ticket'}
        open={creating !== null}
        onOpenChange={(open) => setCreating(open ? creating : null)}
        parent={doc.ref}
      />
      <Stack as="section" gap={2} aria-label={t`Plans and tickets`}>
        <Text as="h2">
          <Trans>Plans and tickets</Trans>
        </Text>
        {tree.length === 0 ? (
          <Text as="p" tone="muted">
            <Trans>Nothing under this spec yet</Trans>
          </Text>
        ) : (
          <SpecTree tree={tree} approvals={approvals} label={t`Plans and tickets`} />
        )}
      </Stack>
      <StatusCounts nodes={nodes} />
      <Gaps nodes={nodes} />
    </Stack>
  );
}
