import type { ReactNode } from 'react';
import { Button } from '@/shared/components/Button/Button';
import styles from './EmptyState.module.scss';

type Props = {
  title: string;
  hint?: string;
  action?: { label: string; onPress: () => void };
  children?: ReactNode;
};

export function EmptyState({ title, hint, action, children }: Props) {
  return (
    <section className={styles.empty}>
      <h2 className={styles.title}>{title}</h2>
      {hint ? <p className={styles.hint}>{hint}</p> : null}
      {children}
      {action ? <Button onPress={action.onPress}>{action.label}</Button> : null}
    </section>
  );
}
