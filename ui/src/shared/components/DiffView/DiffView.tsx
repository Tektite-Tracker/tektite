import { Trans, useLingui } from '@lingui/react/macro';
import { parseUnifiedDiff } from '@/shared/utils/diff';
import styles from './DiffView.module.scss';

export function DiffView({ diff }: { diff: string }) {
  const { t } = useLingui();
  const lines = parseUnifiedDiff(diff);

  return lines.length === 0 ? (
    <p className={styles.same}>
      <Trans>No differences</Trans>
    </p>
  ) : (
    <pre className={styles.diff} aria-label={t`Differences`}>
      {lines.map((line, index) => (
        <span
          key={index}
          className={styles.line}
          data-added={line.added || undefined}
          data-removed={line.removed || undefined}
          data-header={line.header || undefined}
        >
          <span className={styles.mark} aria-hidden="true">
            {line.mark}
          </span>
          {line.text}
          {'\n'}
        </span>
      ))}
    </pre>
  );
}
