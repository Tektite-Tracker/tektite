import { Trans } from '@lingui/react/macro';
import { Button } from '@/shared/components/Button/Button';
import styles from './CopyPath.module.scss';

const copy = (text: string) => void navigator.clipboard?.writeText(text).catch(() => undefined);

export function CopyPath({ path }: { path: string }) {
  return (
    <div className={styles.path}>
      <code className={styles.code}>{path}</code>
      <Button onPress={() => copy(path)}>
        <Trans>Copy path</Trans>
      </Button>
    </div>
  );
}
