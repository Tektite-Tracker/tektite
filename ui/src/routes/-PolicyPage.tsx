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
import styles from '@/domains/policy/components/Policy.module.scss';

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
          <div className={styles.header}>
            <p className={styles.muted}>
              <Trans>Policy is read only here; edit the file in your repository.</Trans>
            </p>
            <CopyPath path={policy.policy.path} />
          </div>
          {policy.diagnostics.length > 0 ? (
            <ul className={styles.diagnostics} aria-label={t`Policy problems`}>
              {policy.diagnostics.map((diagnostic) => (
                <li key={`${diagnostic.code}:${diagnostic.line ?? 0}:${diagnostic.message}`}>
                  <code className={styles.code}>{diagnostic.code}</code> {diagnostic.message}
                </li>
              ))}
            </ul>
          ) : null}
          <div className={styles.picker}>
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
          </div>
          {policy.rows.length === 0 ? (
            <EmptyState title={t`No gates apply`} hint={t`Add gates to .tektite/policy.md to enforce rules.`} />
          ) : (
            <ul className={styles.gates} aria-label={t`Gates`}>
              {policy.rows.map((row) => (
                <GateCard key={row.key} row={row} />
              ))}
            </ul>
          )}
        </>
      ) : null}
    </>
  );
}
