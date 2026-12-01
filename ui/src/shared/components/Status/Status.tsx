import type { IconName } from '@/shared/components/Icon/icons';
import { Icon } from '@/shared/components/Icon/Icon';
import { Row } from '@/shared/components/Row/Row';
import { Text } from '@/shared/components/Text/Text';

export function Status({ icon, label }: { icon: IconName; label: string }) {
  return (
    <Row as="span" gap={1}>
      <Icon name={icon} size="sm" />
      <Text tone="muted" size="sm">
        {label}
      </Text>
    </Row>
  );
}
