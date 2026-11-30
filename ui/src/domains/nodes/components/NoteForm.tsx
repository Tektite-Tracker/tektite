import { useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { addNoteMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { TextActionForm } from '@/domains/nodes/components/TextActionForm';

export function NoteForm({ nodeRef }: { nodeRef: string }) {
  const { t } = useLingui();
  const note = useMutation(addNoteMutation());

  return (
    <TextActionForm
      label={t`Add a note`}
      fieldLabel={t`Note`}
      submitLabel={t`Add note`}
      requiredMessage={t`A note is required`}
      pending={note.isPending}
      error={note.error}
      onSubmit={(text, reset) => note.mutate({ path: { ref: nodeRef }, body: { text } }, { onSuccess: reset })}
    />
  );
}
