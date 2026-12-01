import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { ShowDoc } from '@/shared/api/generated/types.gen';
import { CopyPath } from '@/shared/components/CopyPath/CopyPath';
import { NodeActions } from '@/domains/nodes/components/NodeActions';
import { GateList } from '@/domains/nodes/components/GateList';
import { Properties } from '@/shared/components/Properties/Properties';
import { useNow } from '@/shared/hooks/useNow';
import { formatTimeLeft } from '@/shared/utils/time';
import type { Gate } from '@/domains/nodes/utils/parsers';
import { Stack } from '@/shared/components/Stack/Stack';
import { Text } from '@/shared/components/Text/Text';
import styles from './NodeSide.module.scss';

type Props = { doc: ShowDoc; gates: readonly Gate[] };

const secondMs = 1000;

function MissingLink({ target }: { target: string }) {
  return (
    <Text tone="warning">
      <Trans>{target} (not found)</Trans>
    </Text>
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
    <div className={styles.sections}>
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
      <Stack as="section" gap={2} aria-label={t`Links`}>
        <Text as="h2">
          <Trans>Links</Trans>
        </Text>
        {outgoing.length === 0 && incoming.length === 0 ? (
          <Text as="p" tone="muted">
            <Trans>No links</Trans>
          </Text>
        ) : (
          <Stack as="ul" gap={1}>
            {outgoing.map((link) => (
              <li key={`out:${link.rel}:${link.target}:${link.line}`}>
                <Text tone="muted" size="sm">
                  {link.rel}
                </Text>{' '}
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
                <Text tone="muted" size="sm">
                  {link.rel}
                </Text>{' '}
                <Link to="/nodes/$ref" params={{ ref: link.ref }}>
                  {link.title || link.ref}
                </Link>
              </li>
            ))}
          </Stack>
        )}
      </Stack>
      <Stack as="section" gap={2} aria-label={t`Gates`}>
        <Text as="h2">
          <Trans>Gates</Trans>
        </Text>
        {gates.length === 0 ? (
          <Text as="p" tone="muted">
            <Trans>No gates apply</Trans>
          </Text>
        ) : (
          <GateList
            gates={gates}
            label={t`Gates`}
            approvalRef={doc.kind === 'plan' ? undefined : doc.parent || undefined}
          />
        )}
      </Stack>
      <Stack as="section" gap={2} aria-label={t`File`}>
        <Text as="h2">
          <Trans>File</Trans>
        </Text>
        <CopyPath path={doc.path} />
        <Text as="p" tone="muted">
          <Trans>The body is read only here; edit the file in your editor.</Trans>
        </Text>
      </Stack>
      {(doc.diagnostics ?? []).length > 0 ? (
        <Stack as="section" gap={2} aria-label={t`Diagnostics`}>
          <Text as="h2">
            <Trans>Diagnostics</Trans>
          </Text>
          <Stack as="ul" gap={1}>
            {(doc.diagnostics ?? []).map((diagnostic) => (
              <li
                key={`${diagnostic.code}:${diagnostic.line ?? 0}:${diagnostic.message}`}
                className={styles.diagnostic}
              >
                <strong>{diagnostic.code}</strong> {diagnostic.message}
              </li>
            ))}
          </Stack>
        </Stack>
      ) : null}
    </div>
  );
}
