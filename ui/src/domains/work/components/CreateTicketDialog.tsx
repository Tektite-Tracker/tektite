import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { newNodeMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { Button } from '@/shared/components/Button/Button';
import { Dialog, DialogTitle } from '@/shared/components/Dialog/Dialog';
import { TextField } from '@/shared/components/TextField/TextField';
import { parseCreateTicketForm } from '@/domains/work/utils/parsers';
import { fieldErrors } from '@/shared/utils/form';
import styles from './Work.module.scss';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parent?: string;
};

export function CreateTicketDialog({ open, onOpenChange, parent }: Props) {
  const { t } = useLingui();
  const create = useMutation(newNodeMutation());
  const [title, setTitle] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const form = parseCreateTicketForm({ title });
  const errors = fieldErrors(form);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (form.success) {
      create.mutate(
        { body: { kind: 'ticket', title: form.data.title, ...(parent ? { parent } : {}) } },
        {
          onSuccess: () => {
            onOpenChange(false);
            setTitle('');
            setSubmitted(false);
          },
        },
      );
    }
  };

  return (
    <Dialog isOpen={open} onOpenChange={onOpenChange} aria-label={t`New ticket`}>
      <DialogTitle>
        <Trans>New ticket</Trans>
      </DialogTitle>
      <form className={styles.form} onSubmit={submit}>
        {parent ? (
          <p className={styles.muted}>
            <Trans>Created under {parent}</Trans>
          </p>
        ) : null}
        <TextField
          label={t`Title`}
          value={title}
          onChange={setTitle}
          error={submitted && errors.title ? t`A title is required` : undefined}
          autoFocus
        />
        {create.error ? <ActionError error={create.error} /> : null}
        <Button type="submit" isDisabled={create.isPending}>
          <Trans>Create ticket</Trans>
        </Button>
      </form>
    </Dialog>
  );
}
