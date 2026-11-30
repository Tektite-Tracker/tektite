import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { Button } from '@/shared/components/Button/Button';
import { GridListItem } from '@/shared/components/GridList/GridList';
import { Icon } from '@/shared/components/Icon/Icon';
import { Menu, MenuItem, MenuTrigger } from '@/shared/components/Menu/Menu';
import { selectMoveTargets } from '@/domains/board/utils/selectors';
import { selectPriorityIcon, selectPriorityName } from '@/domains/work/utils/selectors';
import styles from './Board.module.scss';

type Props = {
  card: ListItem;
  showDropped: boolean;
  onMove: (ref: string, status: string) => void;
};

export function BoardCard({ card, showDropped, onMove }: Props) {
  const { t } = useLingui();
  const priority = selectPriorityName(card.priority);
  const holder = card.claim?.holder ?? '';
  const blockers = (card.blocked_by ?? []).length;
  const title = card.title;
  const targets = selectMoveTargets(card.status, showDropped);

  return (
    <GridListItem id={card.ref} textValue={card.title}>
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <Link to="/nodes/$ref" params={{ ref: card.ref }} className={styles.title}>
            {card.title}
          </Link>
          <MenuTrigger>
            <Button aria-label={t`Move ${title}`}>
              <Trans>Move</Trans>
            </Button>
            <Menu onAction={(status) => onMove(card.ref, String(status))}>
              {targets.map((status) => (
                <MenuItem key={status} id={status}>
                  {status}
                </MenuItem>
              ))}
            </Menu>
          </MenuTrigger>
        </div>
        <div className={styles.meta}>
          {priority ? <Icon name={selectPriorityIcon(priority)} label={priority} /> : null}
          {(card.labels ?? []).map((label) => (
            <span key={label} className={styles.label}>
              {label}
            </span>
          ))}
          {holder ? <span>{holder}</span> : null}
          {blockers > 0 ? (
            <span className={styles.blocker}>
              <Trans>{blockers} blockers</Trans>
            </span>
          ) : null}
        </div>
      </div>
    </GridListItem>
  );
}
