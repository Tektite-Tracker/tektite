import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { cx } from '@/shared/utils/dom';
import { Icon } from '@/shared/components/Icon/Icon';
import type { Gate } from '@/domains/nodes/utils/parsers';
import { Stack } from '@/shared/components/Stack/Stack';
import styles from './GateList.module.scss';

function Missing({ items }: { items: readonly string[] }) {
  const list = items.join(', ');
  return (
    <span className={styles.reason}>
      {' '}
      <Trans>Missing: {list}</Trans>
    </span>
  );
}

const planApprovalRule = 'plan-approval';

type Props = { gates: readonly Gate[]; label: string; approvalRef?: string };

export function GateList({ gates, label, approvalRef }: Props) {
  const { t } = useLingui();
  return (
    <Stack as="ul" gap={3} aria-label={label}>
      {gates.map((gate) => (
        <li key={`${gate.name}:${gate.rule}`} className={cx(styles.gate, gate.met ? styles.met : styles.unmet)}>
          <Icon name={gate.met ? 'check' : 'close'} label={gate.met ? t`Passes` : t`Fails`} />
          <span>
            <strong>{gate.name}</strong>
            {gate.met ? null : <span className={styles.reason}> {gate.reason}</span>}
            {!gate.met && gate.items.length > 0 ? <Missing items={gate.items} /> : null}
            {!gate.met && gate.rule === planApprovalRule && approvalRef ? (
              <>
                {' '}
                <Link to="/nodes/$ref" params={{ ref: approvalRef }}>
                  <Trans>Review and approve the plan</Trans>
                </Link>
              </>
            ) : null}
          </span>
        </li>
      ))}
    </Stack>
  );
}
