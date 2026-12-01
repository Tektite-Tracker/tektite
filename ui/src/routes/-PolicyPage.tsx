import { Trans, useLingui } from '@lingui/react/macro';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { VisuallyHidden } from 'react-aria-components';
import { CopyPath } from '@/shared/components/CopyPath/CopyPath';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { SkeletonRows } from '@/shared/components/Skeleton/Skeleton';
import { TextField } from '@/shared/components/TextField/TextField';
import { GateCard } from '@/domains/policy/components/GateCard';
import { usePolicy } from '@/domains/policy/hooks/usePolicy';
import { Text } from '@/shared/components/Text/Text';
import { Card } from '@/shared/components/Card/Card';
import { Stack } from '@/shared/components/Stack/Stack';
import styles from './-PolicyPage.module.scss';

export function PolicyPage() {
  const { t } = useLingui();
  const navigate = useNavigate();
  const { node } = useSearch({ from: '/policy' });
  const policy = usePolicy(node);

  return (
    <>
      <VisuallyHidden>
        <h1>
          <Trans>Policy</Trans>
        </h1>
      </VisuallyHidden>
      {policy.error ? <ErrorState error={policy.error} onRetry={policy.refetch} /> : null}
      {!policy.error && policy.isPending ? <SkeletonRows /> : null}
      {!policy.error && policy.policy ? (
        <>
          <Stack gap={2}>
            <Text as="p" tone="muted">
              <Trans>
                Gates are the rules a node must pass before it can change status, for example a ticket needing passing
                evidence before it is done. Policy is read only here; edit the file in your repository.
              </Trans>
            </Text>
            <CopyPath path={policy.policy.path} />
          </Stack>
          {policy.diagnostics.length > 0 ? (
            <ul className={styles.diagnostics} aria-label={t`Policy problems`}>
              {policy.diagnostics.map((diagnostic) => (
                <li key={`${diagnostic.code}:${diagnostic.line ?? 0}:${diagnostic.message}`}>
                  <Text as="code" size="sm" mono>
                    {diagnostic.code}
                  </Text>{' '}
                  {diagnostic.message}
                </li>
              ))}
            </ul>
          ) : null}
          <Card gap={2}>
            <Text as="p" tone="muted" size="sm">
              <Trans>Enter a node reference to see which gates pass or fail for it.</Trans>
            </Text>
            <TextField
              label={t`Check a node (reference)`}
              value={node ?? ''}
              onChange={(next) =>
                void navigate({
                  to: '/policy',
                  search: { node: next.trim() === '' ? undefined : next.trim() },
                  replace: true,
                })
              }
            />
            {policy.explainError ? <ErrorState error={policy.explainError} /> : null}
          </Card>
          {policy.rows.length === 0 ? (
            <EmptyState title={t`No gates apply`} hint={t`Add gates to .tektite/policy.md to enforce rules.`} />
          ) : (
            <Stack as="ul" gap={3} aria-label={t`Gates`}>
              {policy.rows.map((row) => (
                <GateCard key={row.key} row={row} />
              ))}
            </Stack>
          )}
        </>
      ) : null}
    </>
  );
}
