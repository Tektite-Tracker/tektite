import { Trans, useLingui } from '@lingui/react/macro';
import { useState, type FormEvent } from 'react';
import { Button } from '@/shared/components/Button/Button';
import { Dialog, DialogTitle } from '@/shared/components/Dialog/Dialog';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { TextField } from '@/shared/components/TextField/TextField';
import styles from './Work.module.scss';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parent?: string;
  creating: boolean;
  error: unknown;
  onCreate: (title: string, parent: string | undefined, onDone: () => void) => void;
};

export function CreateTicketDialog({ open, onOpenChange, parent, creating, error, onCreate }: Props) {
  const { t } = useLingui();
  const [title, setTitle] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const missing = title.trim() === '';

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (missing) return;
    onCreate(title.trim(), parent, () => {
      onOpenChange(false);
      setTitle('');
      setSubmitted(false);
    });
  };

  return (
    <Dialog isOpen={open} onOpenChange={onOpenChange} aria-label={t`New ticket`}>
      <DialogTitle>{t`New ticket`}</DialogTitle>
      <form className={styles.form} onSubmit={submit}>
        {parent ? (
          <p className={styles.muted}>
            <Trans>Created under {parent}</Trans>
          </p>
        ) : null}
        <TextField label={t`Title`} value={title} onChange={setTitle} error={submitted && missing ? t`A title is required` : undefined} autoFocus />
        {error ? <ErrorState error={error} /> : null}
        <Button type="submit" isDisabled={creating}>
          <Trans>Create ticket</Trans>
        </Button>
      </form>
    </Dialog>
  );
}
