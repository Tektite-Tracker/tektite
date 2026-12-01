import { Text } from '@/shared/components/Text/Text';
import styles from './NodeRef.module.scss';

export function NodeRef({ nodeRef }: { nodeRef: string }) {
  return (
    <Text tone="muted" size="sm" className={styles.ref} title={nodeRef}>
      {nodeRef}
    </Text>
  );
}
