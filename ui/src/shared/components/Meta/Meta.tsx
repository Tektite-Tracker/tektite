import type { ReactNode } from 'react';
import { Text } from '@/shared/components/Text/Text';

type Props = { tone?: 'muted' | 'success' | 'warning' | 'danger'; children?: ReactNode };

const isEmpty = (value: ReactNode): boolean => value === null || value === undefined || value === false || value === '';

export function Meta({ tone = 'muted', children }: Props) {
  return isEmpty(children) ? null : (
    <Text tone={tone} size="sm">
      {children}
    </Text>
  );
}
