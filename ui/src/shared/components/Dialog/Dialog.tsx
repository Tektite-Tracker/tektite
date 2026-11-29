import { Dialog as AriaDialog, DialogTrigger, Heading, Modal, ModalOverlay, type DialogProps } from 'react-aria-components';
import styles from './Dialog.module.scss';

export { DialogTrigger };

export function Dialog(props: Omit<DialogProps, 'className'>) {
  return (
    <ModalOverlay className={styles.overlay} isDismissable>
      <Modal className={styles.modal}>
        <AriaDialog {...props} className={styles.dialog} />
      </Modal>
    </ModalOverlay>
  );
}

export function DialogTitle({ children }: { children: string }) {
  return (
    <Heading slot="title" className={styles.title}>
      {children}
    </Heading>
  );
}
