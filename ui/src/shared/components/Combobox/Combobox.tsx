import { ComboBox as AriaComboBox, Input, Label, type ComboBoxProps } from 'react-aria-components';
import { ListBox } from '@/shared/components/ListBox/ListBox';
import { Popover } from '@/shared/components/Popover/Popover';
import styles from './Combobox.module.scss';

type Props<T extends object> = Omit<ComboBoxProps<T>, 'className' | 'children'> & {
  label: string;
  children: ComboBoxProps<T>['children'];
};

export function Combobox<T extends object>({ label, children, ...props }: Props<T>) {
  return (
    <AriaComboBox {...props} className={styles.combobox}>
      <Label className={styles.label}>{label}</Label>
      <Input className={styles.input} />
      <Popover>
        <ListBox>{children}</ListBox>
      </Popover>
    </AriaComboBox>
  );
}
