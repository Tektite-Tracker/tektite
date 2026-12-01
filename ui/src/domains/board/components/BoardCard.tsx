import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { Button } from '@/shared/components/Button/Button';
import { Actor } from '@/shared/components/Actor/Actor';
import { GridListItem } from '@/shared/components/GridList/GridList';
import { Badge } from '@/shared/components/Badge/Badge';
import { Row } from '@/shared/components/Row/Row';
import { Stack } from '@/shared/components/Stack/Stack';
import { Icon } from '@/shared/components/Icon/Icon';
import { Menu, MenuItem, MenuTrigger } from '@/shared/components/Menu/Menu';
import { selectMoveTargets } from '@/domains/board/utils/selectors';
import { selectPriorityIcon, selectPriorityName } from '@/domains/work/utils/selectors';
import { Text } from '@/shared/components/Text/Text';
import styles from './BoardCard.module.scss';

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
      <Stack className={styles.card}>
        <div className={styles.cardHead}>
          <Text weight="medium">
            <Link to="/nodes/$ref" params={{ ref: card.ref }}>
              {card.title}
            </Link>
          </Text>
          <MenuTrigger>
            <Button className={styles.move} aria-label={t`Move ${title}`}>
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
        <Row gap={2} className={styles.meta}>
          {priority ? <Icon name={selectPriorityIcon(priority)} label={priority} /> : null}
          {(card.labels ?? []).map((label) => (
            <Badge key={label}>{label}</Badge>
          ))}
          {holder ? <Actor actor={holder} /> : null}
          {blockers > 0 ? (
            <Text tone="danger">
              <Trans>{blockers} blockers</Trans>
            </Text>
          ) : null}
        </Row>
      </Stack>
    </GridListItem>
  );
}
