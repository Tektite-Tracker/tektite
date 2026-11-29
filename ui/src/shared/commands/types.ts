import type { IconName } from '@/shared/components/Icon/icons';

export type Command = {
  id: string;
  label: string;
  icon: IconName;
  hint?: string;
  keywords?: readonly string[];
  run: () => void;
};
