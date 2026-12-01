import type { ReactNode } from 'react';
import { Trans, useLingui } from '@lingui/react/macro';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Actor } from '@/shared/components/Actor/Actor';
import { listEventsOptions, listNodesOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ShowDoc } from '@/shared/api/generated/types.gen';
import { Stack } from '@/shared/components/Stack/Stack';
import { Tab, TabList, TabPanel, Tabs } from '@/shared/components/Tabs/Tabs';
import { formatExitCode, formatTimestamp } from '@/domains/nodes/utils/formatters';
import { selectGapRows, selectOwnEvents } from '@/domains/nodes/utils/selectors';
import { Text } from '@/shared/components/Text/Text';
import styles from './NodeTabs.module.scss';

function Empty({ children }: { children: ReactNode }) {
  return (
    <Text as="p" tone="muted">
      {children}
    </Text>
  );
}

export function EvidenceTab({ doc }: { doc: ShowDoc }) {
  const evidence = doc.evidence ?? [];
  return evidence.length === 0 ? (
    <Empty>
      <Trans>No evidence yet</Trans>
    </Empty>
  ) : (
    <Stack as="ul" gap={3}>
      {evidence.map((item) => {
        const code = formatExitCode(item.exit_code);
        return (
          <Stack as="li" gap={1} className={styles.entry} key={item.ref}>
            <Link to="/nodes/$ref" params={{ ref: item.ref }}>
              {item.claim || item.title}
            </Link>
            {item.command ? (
              <Text as="code" size="sm" mono>
                {item.command}
              </Text>
            ) : null}
            <Text tone="muted" size="sm">
              <Trans>Exit code {code}</Trans>
              {item.commit ? ` · ${item.commit}` : ''}
            </Text>
          </Stack>
        );
      })}
    </Stack>
  );
}

export function GapsTab({ doc }: { doc: ShowDoc }) {
  const { t } = useLingui();
  const gaps = useQuery(listNodesOptions({ query: { under: doc.ref, kind: 'gap', superseded: true } }));
  const rows = selectGapRows(doc.open_items, gaps.data);
  return rows.length === 0 ? (
    <Empty>
      <Trans>No open items or gaps</Trans>
    </Empty>
  ) : (
    <Stack as="ul" gap={3}>
      {rows.map((row) => (
        <Stack as="li" gap={1} className={styles.entry} key={row.key}>
          {row.ref ? (
            <Link to="/nodes/$ref" params={{ ref: row.ref }} className={row.closed ? styles.closed : undefined}>
              {row.text}
            </Link>
          ) : (
            <span className={row.closed ? styles.closed : undefined}>{row.text}</span>
          )}
          <Text tone="muted" size="sm">
            {row.closed ? t`Closed` : t`Open`}
          </Text>
        </Stack>
      ))}
    </Stack>
  );
}

export function HistoryTab({ doc }: { doc: ShowDoc }) {
  const events = useQuery(listEventsOptions({ query: { ancestor: doc.ref, limit: 200 } }));
  const own = selectOwnEvents(events.data?.events, doc.ref);
  return own.length === 0 ? (
    <Empty>
      <Trans>No history yet</Trans>
    </Empty>
  ) : (
    <Stack as="ol" gap={3}>
      {own.map((event) => (
        <Stack as="li" gap={1} className={styles.entry} key={event.id}>
          <strong>{event.type}</strong>
          <Text tone="muted" size="sm">
            <Actor actor={event.actor} /> · {formatTimestamp(event.at)}
            {event.commit ? ` · ${event.commit}` : ''}
          </Text>
        </Stack>
      ))}
    </Stack>
  );
}

export function NodeTabs({ doc }: { doc: ShowDoc }) {
  const { t } = useLingui();
  return (
    <Tabs>
      <TabList aria-label={t`Attached to this node`}>
        <Tab id="evidence">
          <Trans>Evidence</Trans>
        </Tab>
        <Tab id="gaps">
          <Trans>Gaps</Trans>
        </Tab>
        <Tab id="history">
          <Trans>History</Trans>
        </Tab>
      </TabList>
      <TabPanel id="evidence">
        <EvidenceTab doc={doc} />
      </TabPanel>
      <TabPanel id="gaps">
        <GapsTab doc={doc} />
      </TabPanel>
      <TabPanel id="history">
        <HistoryTab doc={doc} />
      </TabPanel>
    </Tabs>
  );
}
