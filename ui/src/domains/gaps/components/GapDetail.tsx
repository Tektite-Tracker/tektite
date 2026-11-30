import { Trans, useLingui } from '@lingui/react/macro';
import { useMutation } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { setStatusMutation } from '@/shared/api/generated/@tanstack/react-query.gen';
import { Button } from '@/shared/components/Button/Button';
import { Stack } from '@/shared/components/Stack/Stack';
import { Text } from '@/shared/components/Text/Text';
import { useSession } from '@/shared/hooks/useSession';
import { ActionError } from '@/domains/nodes/components/ActionError';
import { CloseItemDialog } from '@/domains/gaps/components/CloseItemDialog';
import type { GapRow } from '@/domains/gaps/utils/transforms';

function CloseGap({ row, disabled }: { row: GapRow; disabled: boolean }) {
  const setStatus = useMutation(setStatusMutation());
  return (
    <Stack start>
      <Button
        isDisabled={disabled || setStatus.isPending}
        onPress={() => setStatus.mutate({ path: { ref: row.host.ref }, body: { status: 'done' } })}
      >
        <Trans>Mark done</Trans>
      </Button>
      {setStatus.error ? <ActionError error={setStatus.error} /> : null}
    </Stack>
  );
}

export function GapDetail({ row }: { row: GapRow }) {
  const { t } = useLingui();
  const session = useSession();
  const reason = t`Only a human session can do this`;
  const host = row.host.title;
  const evidence = row.evidence;

  return (
    <Stack gap={4}>
      <Text as="h2" size="lg">
        {row.text}
      </Text>
      <Text as="p" tone="muted">
        {row.kind === 'gap' ? (
          <Trans>A gap, with its own status</Trans>
        ) : (
          <Trans>An open item in the body of {host}</Trans>
        )}
      </Text>
      <Stack as="section" aria-label={t`Blocks`}>
        <Text as="h3">
          <Trans>Blocks</Trans>
        </Text>
        {row.blocks.length === 0 ? (
          <Text as="p" tone="muted">
            <Trans>Blocks nothing</Trans>
          </Text>
        ) : (
          <Stack as="ul" gap={1}>
            {row.blocks.map((node) => (
              <li key={node.ref}>
                <Link to="/nodes/$ref" params={{ ref: node.ref }}>
                  {node.title}
                </Link>
              </li>
            ))}
          </Stack>
        )}
      </Stack>
      {row.closed ? (
        <Text as="p" tone="muted">
          {evidence ? <Trans>Closed with evidence {evidence}</Trans> : <Trans>Closed</Trans>}
        </Text>
      ) : (
        <Stack start>
          {row.kind === 'gap' ? (
            <CloseGap row={row} disabled={!session.isHuman} />
          ) : (
            <CloseItemDialog row={row} disabled={!session.isHuman} />
          )}
          {session.isHuman ? null : (
            <Text as="p" tone="muted">
              {reason}
            </Text>
          )}
        </Stack>
      )}
    </Stack>
  );
}
