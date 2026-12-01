import type { ReactNode } from 'react';
import { NodeRef } from '@/shared/components/NodeRef/NodeRef';
import { Row } from '@/shared/components/Row/Row';
import { Text } from '@/shared/components/Text/Text';
import styles from './ItemRow.module.scss';

type Props = {
  lead: ReactNode;
  nodeRef?: string;
  title: ReactNode;
  titleClassName?: string;
  children?: ReactNode;
};

export function ItemRow({ lead, nodeRef, title, titleClassName, children }: Props) {
  return (
    <Row as="span">
      <Row as="span" gap={1} className={styles.lead}>
        {lead}
      </Row>
      {nodeRef ? <NodeRef nodeRef={nodeRef} /> : null}
      <Text grow className={titleClassName}>
        {title}
      </Text>
      <Row as="span" className={styles.meta}>
        {children}
      </Row>
    </Row>
  );
}
