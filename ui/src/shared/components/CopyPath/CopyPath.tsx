import { Trans } from '@lingui/react/macro';
import { Button } from '@/shared/components/Button/Button';
import { copyText } from '@/shared/utils/dom';
import styles from './CopyPath.module.scss';

export function CopyPath({ path }: { path: string }) {
  return (
    <div className={styles.path}>
      <code className={styles.code}>{path}</code>
      <Button onPress={() => copyText(path)}>
        <Trans>Copy path</Trans>
      </Button>
    </div>
  );
}
