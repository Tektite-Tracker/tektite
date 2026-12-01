import { Trans, useLingui } from '@lingui/react/macro';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { VisuallyHidden } from 'react-aria-components';
import { Checkbox } from '@/shared/components/Checkbox/Checkbox';
import { EmptyState } from '@/shared/components/EmptyState/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { SkeletonRows } from '@/shared/components/Skeleton/Skeleton';
import { SpecRow } from '@/domains/specs/components/SpecRow';
import { useSpecs } from '@/domains/specs/hooks/useSpecs';
import { Stack } from '@/shared/components/Stack/Stack';
import styles from './-SpecsPage.module.scss';

export function SpecsPage() {
  const { t } = useLingui();
  const navigate = useNavigate();
  const { archived } = useSearch({ from: '/specs/' });
  const specs = useSpecs(archived);

  return (
    <>
      <VisuallyHidden>
        <h1>
          <Trans>Specs</Trans>
        </h1>
      </VisuallyHidden>
      <Stack gap={2} className={styles.toolbar}>
        <Checkbox
          isSelected={archived === true}
          onChange={(next) => void navigate({ to: '/specs', search: { archived: next || undefined }, replace: true })}
        >
          <Trans>Show archived</Trans>
        </Checkbox>
      </Stack>
      {specs.error ? <ErrorState error={specs.error} onRetry={() => void specs.refetch()} /> : null}
      {!specs.error && specs.isPending ? <SkeletonRows /> : null}
      {!specs.error && !specs.isPending && specs.rollups.length === 0 ? (
        <EmptyState title={t`There are no specs yet`} hint={t`Create one with tektite new spec.`} />
      ) : null}
      {!specs.error && specs.rollups.length > 0 ? (
        <Stack as="ul" gap={3} aria-label={t`Specs`} className={styles.grid}>
          {specs.rollups.map((rollup) => (
            <SpecRow key={rollup.spec.ref} rollup={rollup} />
          ))}
        </Stack>
      ) : null}
    </>
  );
}
