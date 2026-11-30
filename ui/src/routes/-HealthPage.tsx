import { Trans, useLingui } from '@lingui/react/macro';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { VisuallyHidden } from 'react-aria-components';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { SkeletonRows } from '@/shared/components/Skeleton/Skeleton';
import { FindingGroup } from '@/domains/health/components/FindingGroup';
import { HealthCounts } from '@/domains/health/components/HealthCounts';
import { useHealth } from '@/domains/health/hooks/useHealth';
import { toCounts, toPolicyViolations, toSeverityGroups } from '@/domains/health/utils/transforms';
import styles from '@/domains/health/components/Health.module.scss';

export function HealthPage() {
  const { t } = useLingui();
  const navigate = useNavigate();
  const { stale } = useSearch({ from: '/health' });
  const health = useHealth(stale === true);

  const labels: Record<string, string> = { error: t`Errors`, warning: t`Warnings`, note: t`Notes` };
  const policy = toPolicyViolations(health.problems);
  const groups = toSeverityGroups(health.problems);
  const healthy = !health.isPending && !health.error && health.problems.length === 0 && !health.staleRunning;

  return (
    <>
      <VisuallyHidden>
        <h1>
          <Trans>Health</Trans>
        </h1>
      </VisuallyHidden>
      <div className={styles.toolbar}>
        <Checkbox
          isSelected={stale === true}
          onChange={(next) => void navigate({ to: '/health', search: { stale: next || undefined }, replace: true })}
        >
          <Trans>Include the stale evidence check</Trans>
        </Checkbox>
        {health.staleRunning ? (
          <span role="status" className={styles.muted}>
            <Trans>Running the stale check…</Trans>
          </span>
        ) : null}
      </div>
      {health.error ? <ErrorState error={health.error} onRetry={health.refetch} /> : null}
      {!health.error && health.isPending ? <SkeletonRows /> : null}
      {!health.error && !health.isPending ? <HealthCounts counts={toCounts(health.problems)} /> : null}
      {healthy ? (
        <EmptyState title={t`The repository is healthy`} hint={t`tektite check reports no findings.`} />
      ) : null}
      {policy.length > 0 ? (
        <FindingGroup label={t`Policy violations`} problems={policy}>
          <p className={styles.muted}>
            <Trans>These nodes skipped a gate that policy requires.</Trans>
          </p>
        </FindingGroup>
      ) : null}
      {groups.map((group) => (
        <FindingGroup key={group.id} label={labels[group.id] ?? group.id} problems={group.items} />
      ))}
    </>
  );
}
