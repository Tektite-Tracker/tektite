import { useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { addNoteMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { ActionForm } from '@/domains/nodes/components/ActionForm';
import { TextField } from '@/shared/components/TextField/TextField';
import { parseNoteForm } from '@/domains/nodes/utils/parsers';
import { fieldErrors } from '@/shared/utils/form';

export function NoteForm({ nodeRef }: { nodeRef: string }) {
  const { t } = useLingui();
  const note = useMutation(addNoteMutation());
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const form = parseNoteForm({ text });
  const errors = fieldErrors(form);

  const submit = () => {
    setSubmitted(true);
    if (form.success) {
      note.mutate(
        { path: { ref: nodeRef }, body: { text: form.data.text } },
        {
          onSuccess: () => {
            setText('');
            setSubmitted(false);
          },
        },
      );
    }
  };

  return (
    <ActionForm
      label={t`Add a note`}
      submitLabel={t`Add note`}
      pending={note.isPending}
      error={note.error}
      onSubmit={submit}
    >
      <TextField
        label={t`Note`}
        value={text}
        onChange={setText}
        error={submitted && errors.text ? t`A note is required` : undefined}
      />
    </ActionForm>
  );
}
