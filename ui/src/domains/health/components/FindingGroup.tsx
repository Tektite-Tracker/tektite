import type { ReactNode } from 'react';
import type { Problem } from '@/shared/api/generated/types.gen';
import { Finding } from '@/domains/health/components/Finding';
import styles from './Health.module.scss';

type Props = { label: string; problems: readonly Problem[]; children?: ReactNode };

export function FindingGroup({ label, problems, children }: Props) {
  return (
    <section className={styles.group} aria-label={label}>
      <h2 className={styles.heading}>
        {label} ({problems.length})
      </h2>
      {children}
      <ul className={styles.findings}>
        {problems.map((problem, index) => (
          <Finding key={`${problem.code}:${problem.path}:${problem.line}:${index}`} problem={problem} />
        ))}
      </ul>
    </section>
  );
}
