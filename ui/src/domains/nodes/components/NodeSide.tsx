import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { ShowDoc } from '@/shared/api/generated/types.gen';
import { Button } from '@/shared/components/Button/Button';
import { NodeActions } from '@/domains/nodes/components/NodeActions';
import { GateList } from '@/domains/nodes/components/GateList';
import { Properties } from '@/shared/components/Properties/Properties';
import { useNow } from '@/shared/hooks/useNow';
import { formatTimeLeft } from '@/shared/utils/time';
import type { Gate } from '@/domains/nodes/utils/parsers';
import styles from './Node.module.scss';

type Props = { doc: ShowDoc; gates: readonly Gate[] };

const secondMs = 1000;

const copy = (text: string) => void navigator.clipboard?.writeText(text).catch(() => undefined);

function MissingLink({ target }: { target: string }) {
  return (
    <span className={styles.warning}>
      <Trans>{target} (not found)</Trans>
    </span>
  );
}

export function NodeSide({ doc, gates }: Props) {
  const { t } = useLingui();
  const now = useNow(secondMs);
  const holder = doc.claim?.holder ?? '';
  const left = holder ? formatTimeLeft(doc.claim.expires_at, now) : '';
  const priority =
    doc.fields.priority === undefined || doc.fields.priority === null ? '-' : String(doc.fields.priority);
  const labels = Array.isArray(doc.fields.labels) ? doc.fields.labels.join(', ') : '';
  const outgoing = doc.links ?? [];
  const incoming = doc.backlinks ?? [];

  return (
    <div className={styles.side}>
      <Properties
        label={t`Properties`}
        items={[
          { label: t`Kind`, value: doc.kind },
          { label: t`Status`, value: doc.status },
          { label: t`Priority`, value: priority },
          { label: t`Labels`, value: labels || '-' },
          {
            label: t`Parent`,
            value: doc.parent ? (
              <Link to="/nodes/$ref" params={{ ref: doc.parent }}>
                {doc.parent}
              </Link>
            ) : (
              '-'
            ),
          },
          {
            label: t`Lease holder`,
            value: holder ? (left ? t`${holder}, ${left} left` : t`${holder}, lease expired`) : '-',
          },
        ]}
      />
      <NodeActions doc={doc} />
      <section className={styles.section} aria-label={t`Links`}>
        <h2 className={styles.sectionTitle}>
          <Trans>Links</Trans>
        </h2>
        {outgoing.length === 0 && incoming.length === 0 ? (
          <p className={styles.muted}>
            <Trans>No links</Trans>
          </p>
        ) : (
          <ul className={styles.list}>
            {outgoing.map((link) => (
              <li key={`out:${link.rel}:${link.target}:${link.line}`}>
                <span className={styles.rel}>{link.rel}</span>{' '}
                {link.ref ? (
                  <Link to="/nodes/$ref" params={{ ref: link.ref }}>
                    {link.display || link.target}
                  </Link>
                ) : (
                  <MissingLink target={link.target} />
                )}
              </li>
            ))}
            {incoming.map((link) => (
              <li key={`in:${link.rel}:${link.ref}:${link.line}`}>
                <span className={styles.rel}>{link.rel}</span>{' '}
                <Link to="/nodes/$ref" params={{ ref: link.ref }}>
                  {link.title || link.ref}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className={styles.section} aria-label={t`Gates`}>
        <h2 className={styles.sectionTitle}>
          <Trans>Gates</Trans>
        </h2>
        {gates.length === 0 ? (
          <p className={styles.muted}>
            <Trans>No gates apply</Trans>
          </p>
        ) : (
          <GateList gates={gates} label={t`Gates`} />
        )}
      </section>
      <section className={styles.section} aria-label={t`File`}>
        <h2 className={styles.sectionTitle}>
          <Trans>File</Trans>
        </h2>
        <div className={styles.path}>
          <code className={styles.code}>{doc.path}</code>
          <Button onPress={() => copy(doc.path)}>
            <Trans>Copy path</Trans>
          </Button>
        </div>
        <p className={styles.muted}>
          <Trans>The body is read only here; edit the file in your editor.</Trans>
        </p>
      </section>
      {(doc.diagnostics ?? []).length > 0 ? (
        <section className={styles.section} aria-label={t`Diagnostics`}>
          <h2 className={styles.sectionTitle}>
            <Trans>Diagnostics</Trans>
          </h2>
          <ul className={styles.list}>
            {(doc.diagnostics ?? []).map((diagnostic) => (
              <li
                key={`${diagnostic.code}:${diagnostic.line ?? 0}:${diagnostic.message}`}
                className={styles.diagnostic}
              >
                <strong>{diagnostic.code}</strong> {diagnostic.message}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
