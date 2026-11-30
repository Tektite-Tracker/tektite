import { useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { linkMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { ActionForm } from '@/domains/nodes/components/ActionForm';
import { Radio, RadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { TextField } from '@/shared/components/TextField/TextField';
import { parseLinkForm } from '@/domains/nodes/utils/parsers';
import { linkTypes } from '@/domains/nodes/utils/selectors';
import { fieldErrors } from '@/shared/utils/form';

export function LinkForm({ nodeRef }: { nodeRef: string }) {
  const { t } = useLingui();
  const link = useMutation(linkMutation());
  const [rel, setRel] = useState<string>(linkTypes[0]);
  const [target, setTarget] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const form = parseLinkForm({ rel, target });
  const errors = fieldErrors(form);

  const submit = () => {
    setSubmitted(true);
    if (form.success) {
      link.mutate(
        { path: { ref: nodeRef }, body: { rel: form.data.rel, target: form.data.target } },
        {
          onSuccess: () => {
            setTarget('');
            setSubmitted(false);
          },
        },
      );
    }
  };

  return (
    <ActionForm
      label={t`Add a link`}
      submitLabel={t`Add link`}
      pending={link.isPending}
      error={link.error}
      onSubmit={submit}
    >
      <RadioGroup label={t`Link type`} value={rel} onChange={setRel}>
        {linkTypes.map((type) => (
          <Radio key={type} value={type}>
            {type}
          </Radio>
        ))}
      </RadioGroup>
      <TextField
        label={t`Target`}
        value={target}
        onChange={setTarget}
        error={submitted && errors.target ? t`A target is required` : undefined}
      />
    </ActionForm>
  );
}
