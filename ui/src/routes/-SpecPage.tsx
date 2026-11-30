import { Trans, useLingui } from '@lingui/react/macro';
import { useParams } from '@tanstack/react-router';
import type { ListItem, ShowDoc } from '@/shared/api/generated/types.gen';
import { Badge } from '@/shared/components/Badge/Badge';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { Icon } from '@/shared/components/Icon/Icon';
import { Row } from '@/shared/components/Row/Row';
import { SkeletonBlock } from '@/shared/components/Skeleton/Skeleton';
import { Stack } from '@/shared/components/Stack/Stack';
import { Tab, TabList, TabPanel, Tabs } from '@/shared/components/Tabs/Tabs';
import { Text } from '@/shared/components/Text/Text';
import { NodeBody } from '@/domains/nodes/components/NodeBody';
import { NodeSide } from '@/domains/nodes/components/NodeSide';
import { EvidenceTab, HistoryTab } from '@/domains/nodes/components/NodeTabs';
import { useNode } from '@/domains/nodes/hooks/useNode';
import { selectStatusIcon, type ApprovalState } from '@/domains/nodes/utils/selectors';
import { SpecGaps, SpecWork } from '@/domains/specs/components/SpecWork';
import { SpecProgress } from '@/domains/specs/components/SpecProgress';
import { useSpec } from '@/domains/specs/hooks/useSpec';
import { isTicket } from '@/domains/specs/utils/predicates';
import { selectProgress } from '@/domains/specs/utils/selectors';

type Loaded = { doc: ShowDoc; nodes: readonly ListItem[]; approvals: ReadonlyMap<string, ApprovalState> };

function SpecTabs({ doc, nodes, approvals }: Loaded) {
  const { t } = useLingui();
  const { gates } = useNode(doc.ref);
  const progress = selectProgress(nodes.filter(isTicket).map((ticket) => ticket.status));

  return (
    <Stack gap={4}>
      <Stack gap={2}>
        <Row>
          <Icon name={selectStatusIcon(doc.status)} label={doc.status} />
          <Text as="h1" size="xl">
            {doc.title}
          </Text>
          <Badge>{doc.status}</Badge>
        </Row>
        <Text tone="muted" size="sm">
          <SpecProgress progress={progress} />
        </Text>
      </Stack>
      <Tabs>
        <TabList aria-label={t`Spec sections`}>
          <Tab id="overview">
            <Trans>Overview</Trans>
          </Tab>
          <Tab id="work">
            <Trans>Work</Trans>
          </Tab>
          <Tab id="gaps">
            <Trans>Gaps</Trans>
          </Tab>
          <Tab id="evidence">
            <Trans>Evidence</Trans>
          </Tab>
          <Tab id="history">
            <Trans>History</Trans>
          </Tab>
          <Tab id="details">
            <Trans>Details and actions</Trans>
          </Tab>
        </TabList>
        <TabPanel id="overview">
          <NodeBody doc={doc} showTitle={false} />
        </TabPanel>
        <TabPanel id="work">
          <SpecWork doc={doc} nodes={nodes} approvals={approvals} />
        </TabPanel>
        <TabPanel id="gaps">
          <SpecGaps nodes={nodes} />
        </TabPanel>
        <TabPanel id="evidence">
          <EvidenceTab doc={doc} />
        </TabPanel>
        <TabPanel id="history">
          <HistoryTab doc={doc} />
        </TabPanel>
        <TabPanel id="details">
          <NodeSide doc={doc} gates={gates} />
        </TabPanel>
      </Tabs>
    </Stack>
  );
}

export function SpecPage() {
  const { ref } = useParams({ from: '/specs/$ref' });
  const spec = useSpec(ref);

  return spec.doc.isError ? (
    <ErrorState error={spec.doc.error} onRetry={() => void spec.doc.refetch()} />
  ) : spec.doc.data ? (
    <SpecTabs doc={spec.doc.data} nodes={spec.nodes} approvals={spec.approvals} />
  ) : (
    <SkeletonBlock lines={8} />
  );
}
