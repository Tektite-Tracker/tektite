import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { Problem } from '@/shared/api/generated/types.gen';
import { selectTarget } from '@/domains/health/utils/selectors';
import styles from './Health.module.scss';

export function Finding({ problem }: { problem: Problem }) {
  const target = selectTarget(problem);
  const line = problem.line;
  return (
    <li className={styles.finding}>
      <span>
        <code className={styles.code}>{problem.code}</code> {problem.message}
      </span>
      <span className={styles.meta}>
        {target ? (
          <Link to="/nodes/$ref" params={{ ref: target }}>
            {target}
          </Link>
        ) : null}
        <code className={styles.code}>{problem.path}</code>
        {line > 0 ? <Trans>line {line}</Trans> : null}
      </span>
      {problem.hint ? <span className={styles.muted}>{problem.hint}</span> : null}
    </li>
  );
}
