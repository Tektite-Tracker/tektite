import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { Problem } from '@/shared/api/generated/types.gen';
import { selectTarget } from '@/domains/health/utils/selectors';
import { Text } from '@/shared/components/Text/Text';
import { Card } from '@/shared/components/Card/Card';

export function Finding({ problem }: { problem: Problem }) {
  const target = selectTarget(problem);
  const line = problem.line;
  return (
    <Card as="li" gap={1}>
      <span>
        <Text as="code" size="sm" mono>
          {problem.code}
        </Text>{' '}
        {problem.message}
      </span>
      <Text tone="muted" size="sm">
        {target ? (
          <Link to="/nodes/$ref" params={{ ref: target }}>
            {target}
          </Link>
        ) : null}
        <Text as="code" size="sm" mono>
          {problem.path}
        </Text>
        {line > 0 ? <Trans>line {line}</Trans> : null}
      </Text>
      {problem.hint ? <Text tone="muted">{problem.hint}</Text> : null}
    </Card>
  );
}
