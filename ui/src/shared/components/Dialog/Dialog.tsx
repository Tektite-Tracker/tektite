import type { ReactNode } from 'react';
import {
  Dialog as AriaDialog,
  DialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
  type DialogProps,
} from 'react-aria-components';
import styles from './Dialog.module.scss';

export { DialogTrigger };

type Props = Omit<DialogProps, 'className'> & { isOpen?: boolean; onOpenChange?: (open: boolean) => void };

export function Dialog({ isOpen, onOpenChange, ...props }: Props) {
  return (
    <ModalOverlay className={styles.overlay} isDismissable isOpen={isOpen} onOpenChange={onOpenChange}>
      <Modal className={styles.modal}>
        <AriaDialog {...props} className={styles.dialog} />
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
