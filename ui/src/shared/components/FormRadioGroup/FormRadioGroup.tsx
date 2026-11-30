import { Radio, RadioGroup } from '@/shared/components/RadioGroup/RadioGroup';
import { useFieldContext } from '@/shared/hooks/useFormContexts';

type Props = { label: string; options: readonly string[] };

export function FormRadioGroup({ label, options }: Props) {
  const field = useFieldContext<string>();

  return (
    <RadioGroup name={field.name} label={label} value={field.state.value} onChange={field.handleChange}>
      {options.map((option) => (
        <Radio key={option} value={option}>
          {option}
        </Radio>
      ))}
    </RadioGroup>
  );
}
