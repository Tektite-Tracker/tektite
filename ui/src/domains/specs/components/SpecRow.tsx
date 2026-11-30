import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { Icon } from '@/shared/components/Icon/Icon';
import { SpecProgress } from '@/domains/specs/components/SpecProgress';
import { selectStatusIcon } from '@/domains/nodes/utils/selectors';
import type { SpecRollup } from '@/domains/specs/utils/transforms';
import styles from './Specs.module.scss';

export function SpecRow({ rollup }: { rollup: SpecRollup<ListItem> }) {
  const { spec, openGaps, awaiting } = rollup;
  return (
    <li className={styles.row}>
      <Icon name={selectStatusIcon(spec.status)} label={spec.status} />
      <Link to="/specs/$ref" params={{ ref: spec.ref }} className={styles.title}>
        {spec.title}
      </Link>
      <span className={styles.meta}>
        <SpecProgress progress={rollup.progress} />
      </span>
      <span className={openGaps > 0 ? styles.warn : styles.meta}>
        <Trans>{openGaps} open gaps</Trans>
      </span>
      <span className={awaiting > 0 ? styles.warn : styles.meta}>
        <Trans>{awaiting} awaiting approval</Trans>
      </span>
    </li>
  );
}
