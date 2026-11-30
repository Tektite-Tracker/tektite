import type { ReactNode } from 'react';
import { TextActionForm } from '@/domains/nodes/components/TextActionForm';
import { Dialog, DialogTitle, DialogTrigger } from '@/shared/components/Dialog/Dialog';

type Props = {
  trigger?: ReactNode;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  intro?: ReactNode;
  fieldLabel: string;
  submitLabel: string;
  requiredMessage: string;
  pending: boolean;
  error: unknown;
  onSubmit: (text: string, close: () => void) => void;
};

export function PromptDialog({ trigger, isOpen, onOpenChange, title, onSubmit, ...form }: Props) {
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <Dialog aria-label={title}>
        {({ close }) => (
          <>
            <DialogTitle>{title}</DialogTitle>
            <TextActionForm label={title} autoFocus onSubmit={(text) => onSubmit(text, close)} {...form} />
          </>
        )}
      </Dialog>
    </DialogTrigger>
  );
}
