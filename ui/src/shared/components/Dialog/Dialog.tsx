import type { ReactNode } from 'react';
import {
  Dialog as AriaDialog,
  DialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
  type DialogProps,
} from 'react-aria-components';
import { cx } from '@/shared/utils/dom';
import styles from './Dialog.module.scss';

export { DialogTrigger };

type Props = Omit<DialogProps, 'className'> & {
  className?: string;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function Dialog({ isOpen, onOpenChange, className, ...props }: Props) {
  return (
    <ModalOverlay className={styles.overlay} isDismissable isOpen={isOpen} onOpenChange={onOpenChange}>
      <Modal className={styles.modal}>
        <AriaDialog {...props} className={cx(styles.dialog, className)} />
      </Modal>
    </ModalOverlay>
  );
}

export function DialogTitle({ children }: { children: ReactNode }) {
  return (
    <Heading slot="title" className={styles.title}>
      {children}
    </Heading>
  );
}
