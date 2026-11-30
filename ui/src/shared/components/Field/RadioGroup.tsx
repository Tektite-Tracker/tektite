import { Radio, RadioGroup as BaseRadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { useFieldContext } from '@/shared/components/Form/context';

type Props = { label: string; options: readonly string[] };

export function RadioGroup({ label, options }: Props) {
  const field = useFieldContext<string>();

  return (
    <BaseRadioGroup name={field.name} label={label} value={field.state.value} onChange={field.handleChange}>
      {options.map((option) => (
        <Radio key={option} value={option}>
          {option}
        </Radio>
      ))}
    </BaseRadioGroup>
  );
}
