import { ComboBox as AriaComboBox, Input, Label, type ComboBoxProps } from 'react-aria-components';
import { ListBox } from '@/shared/components/ListBox/ListBox';
import { Popover } from '@/shared/components/Popover/Popover';
import { cx } from '@/shared/utils/dom';
import styles from './Combobox.module.scss';

type Props<T extends object> = Omit<ComboBoxProps<T>, 'className' | 'children'> & {
  label: string;
  className?: string;
  children: ComboBoxProps<T>['children'];
};

export function Combobox<T extends object>({ label, className, children, ...props }: Props<T>) {
  return (
    <AriaComboBox {...props} className={cx(styles.combobox, className)}>
      <Label className={styles.label}>{label}</Label>
      <Input className={styles.input} />
      <Popover>
        <ListBox>{children}</ListBox>
      </Popover>
    </AriaComboBox>
  );
}
