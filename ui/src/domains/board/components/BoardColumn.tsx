import { useDragAndDrop, isTextDropItem } from 'react-aria-components';
import type { ListItem } from '@/shared/api/generated/types.gen';
import { GridList } from '@/shared/components/GridList/GridList';
import { BoardCard } from '@/domains/board/components/BoardCard';
import { cardType, encodeCard, parseDraggedCard } from '@/domains/board/utils/parsers';
import { selectIsMovable } from '@/domains/board/utils/selectors';
import { Text } from '@/shared/components/Text/Text';
import { Badge } from '@/shared/components/Badge/Badge';
import { Row } from '@/shared/components/Row/Row';
import styles from './BoardColumn.module.scss';

type Props = {
  id: string;
  label: string;
  items: readonly ListItem[];
  showDropped: boolean;
  onMove: (ref: string, status: string) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
};

export function BoardColumn({ id, label, items, showDropped, onMove, onDragStart, onDragEnd }: Props) {
  const movable = selectIsMovable(id);
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ [cardType]: encodeCard(String(key)) })),
    acceptedDragTypes: movable ? [cardType] : [],
    getDropOperation: () => (movable ? 'move' : 'cancel'),
    onRootDrop: async (event) => {
      const payloads = await Promise.all(event.items.filter(isTextDropItem).map((item) => item.getText(cardType)));
      payloads.forEach((payload) => {
        const ref = parseDraggedCard(payload);
        if (ref !== null) onMove(ref, id);
      });
    },
    onDragStart,
    onDragEnd,
  });

  return (
    <section className={styles.column} aria-label={label}>
      <Row gap={2} className={styles.heading}>
        <Text as="h2">{label}</Text>
        <Badge>{items.length}</Badge>
      </Row>
      <GridList aria-label={label} items={items} dragAndDropHooks={dragAndDropHooks}>
        {(card) => <BoardCard card={card} showDropped={showDropped} onMove={onMove} />}
      </GridList>
    </section>
  );
}
