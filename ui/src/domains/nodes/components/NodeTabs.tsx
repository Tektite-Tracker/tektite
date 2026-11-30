import type { ReactNode } from 'react';
import { Trans, useLingui } from '@lingui/react/macro';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { listEventsOptions, listNodesOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ShowDoc } from '@/shared/api/generated/types.gen';
import { Tab, TabList, TabPanel, Tabs } from '@/shared/components/Tabs/Tabs';
import { formatExitCode, formatTimestamp } from '@/domains/nodes/utils/formatters';
import { selectGapRows, selectOwnEvents } from '@/domains/nodes/utils/selectors';
import styles from './Node.module.scss';

function Empty({ children }: { children: ReactNode }) {
  return <p className={styles.muted}>{children}</p>;
}

function EvidenceTab({ doc }: { doc: ShowDoc }) {
  const evidence = doc.evidence ?? [];
  return evidence.length === 0 ? (
    <Empty>
      <Trans>No evidence yet</Trans>
    </Empty>
  ) : (
    <ul className={styles.table}>
      {evidence.map((item) => {
        const code = formatExitCode(item.exit_code);
        return (
          <li key={item.ref} className={styles.entry}>
            <Link to="/nodes/$ref" params={{ ref: item.ref }}>
              {item.claim || item.title}
            </Link>
            {item.command ? <code className={styles.code}>{item.command}</code> : null}
            <span className={styles.entryMeta}>
              <Trans>Exit code {code}</Trans>
              {item.commit ? ` · ${item.commit}` : ''}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function GapsTab({ doc }: { doc: ShowDoc }) {
  const { t } = useLingui();
  const gaps = useQuery(listNodesOptions({ query: { under: doc.ref, kind: 'gap', superseded: true } }));
  const rows = selectGapRows(doc.open_items, gaps.data);
  return rows.length === 0 ? (
    <Empty>
      <Trans>No open items or gaps</Trans>
    </Empty>
  ) : (
    <ul className={styles.table}>
      {rows.map((row) => (
        <li key={row.key} className={styles.entry}>
          {row.ref ? (
            <Link to="/nodes/$ref" params={{ ref: row.ref }} className={row.closed ? styles.closed : undefined}>
              {row.text}
            </Link>
          ) : (
            <span className={row.closed ? styles.closed : undefined}>{row.text}</span>
          )}
          <span className={styles.entryMeta}>{row.closed ? t`Closed` : t`Open`}</span>
        </li>
      ))}
    </ul>
  );
}

function HistoryTab({ doc }: { doc: ShowDoc }) {
  const events = useQuery(listEventsOptions({ query: { ancestor: doc.ref, limit: 200 } }));
  const own = selectOwnEvents(events.data?.events, doc.ref);
  return own.length === 0 ? (
    <Empty>
      <Trans>No history yet</Trans>
    </Empty>
  ) : (
    <ol className={styles.table}>
      {own.map((event) => (
        <li key={event.id} className={styles.entry}>
          <strong>{event.type}</strong>
          <span className={styles.entryMeta}>
            {event.actor} · {formatTimestamp(event.at)}
            {event.commit ? ` · ${event.commit}` : ''}
          </span>
        </li>
      ))}
    </ol>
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
