import { Radio, RadioGroup as BaseRadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { useFieldContext } from '@/shared/components/Form/context';
import { selectFieldMessage } from '@/shared/utils/form';

type Props = { label: string; options: readonly string[]; labels?: Readonly<Record<string, string>> };

export function RadioGroup({ label, options, labels }: Props) {
  const field = useFieldContext<string>();

  return (
    <BaseRadioGroup
      name={field.name}
      label={label}
      value={field.state.value}
      onChange={field.handleChange}
      error={selectFieldMessage(field.state.meta.errors)}
    >
      {options.map((option) => (
        <Radio key={option} value={option}>
          {labels?.[option] ?? option}
        </Radio>
      ))}
    </BaseRadioGroup>
  );
}
