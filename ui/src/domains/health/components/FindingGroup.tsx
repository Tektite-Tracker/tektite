import type { ReactNode } from 'react';
import type { Problem } from '@/shared/api/generated/types.gen';
import { Finding } from '@/domains/health/components/Finding';
import { Text } from '@/shared/components/Text/Text';
import { Stack } from '@/shared/components/Stack/Stack';

type Props = { label: string; problems: readonly Problem[]; children?: ReactNode };

export function FindingGroup({ label, problems, children }: Props) {
  return (
    <Stack as="section" gap={2} aria-label={label}>
      <Text as="h2">
        {label} ({problems.length})
      </Text>
      {children}
      <Stack as="ul" gap={2}>
        {problems.map((problem, index) => (
          <Finding key={`${problem.code}:${problem.path}:${problem.line}:${index}`} problem={problem} />
        ))}
      </Stack>
    </Stack>
  );
}
