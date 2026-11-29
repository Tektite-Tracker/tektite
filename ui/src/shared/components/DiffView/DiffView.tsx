import { useLingui } from '@lingui/react/macro';
import { parseUnifiedDiff } from '@/shared/utils/parsers';
import styles from './DiffView.module.scss';

const marks = { add: '+', remove: '-', context: ' ', hunk: '', meta: '' } as const;

export function DiffView({ diff }: { diff: string }) {
  const { t } = useLingui();
  const lines = parseUnifiedDiff(diff);

  if (lines.length === 0) return <p className={styles.same}>{t`No differences`}</p>;

  return (
    <pre className={styles.diff} aria-label={t`Differences`}>
      {lines.map((line, index) => (
        <span key={index} className={styles.line} data-kind={line.kind}>
          <span className={styles.mark} aria-hidden="true">
            {marks[line.kind]}
          </span>
          {line.text}
          {'\n'}
        </span>
      ))}
    </pre>
  );
}
