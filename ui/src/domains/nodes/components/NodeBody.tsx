import { Stack } from '@/shared/components/Stack/Stack';
import { Text } from '@/shared/components/Text/Text';
import type { ShowDoc } from '@/shared/api/generated/types.gen';
import { NodeMarkdown } from './NodeMarkdown';

export function NodeBody({ doc, showTitle = true }: { doc: ShowDoc; showTitle?: boolean }) {
  const resolved = new Map(
    (doc.links ?? []).filter((link) => link.ref).map((link) => [link.target, link.ref as string]),
  );

  return (
    <Stack gap={4}>
      {showTitle ? (
        <Text as="h1" size="xl">
          {doc.title}
        </Text>
      ) : null}
      <NodeMarkdown resolved={resolved}>{doc.body}</NodeMarkdown>
    </Stack>
  );
}
