import { Trans, useLingui } from '@lingui/react/macro';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { listEventsOptions, listNodesOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import type { ShowDoc } from '@/shared/api/generated/types.gen';
import { Tab, TabList, TabPanel, Tabs } from '@/shared/components/Tabs/Tabs';
import { formatExitCode, formatTimestamp } from '@/domains/nodes/utils/formatters';
import { selectGapRows, selectOwnEvents } from '@/domains/nodes/utils/selectors';
import styles from './Node.module.scss';

function Empty({ children }: { children: string }) {
  return <p className={styles.muted}>{children}</p>;
}

function EvidenceTab({ doc }: { doc: ShowDoc }) {
  const { t } = useLingui();
  const evidence = doc.evidence ?? [];
  if (evidence.length === 0) return <Empty>{t`No evidence yet`}</Empty>;
  return (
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
  if (rows.length === 0) return <Empty>{t`No open items or gaps`}</Empty>;
  return (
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
  const { t } = useLingui();
  const events = useQuery(listEventsOptions({ query: { ancestor: doc.ref, limit: 200 } }));
  const own = selectOwnEvents(events.data?.events, doc.ref);
  if (own.length === 0) return <Empty>{t`No history yet`}</Empty>;
  return (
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
        <Tab id="evidence">{t`Evidence`}</Tab>
        <Tab id="gaps">{t`Gaps`}</Tab>
        <Tab id="history">{t`History`}</Tab>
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
