import type { ShowDoc } from '@/shared/api/generated/types.gen';
import { NodeMarkdown } from './NodeMarkdown';
import styles from './Node.module.scss';

export function NodeBody({ doc }: { doc: ShowDoc }) {
  const resolved = new Map(
    (doc.links ?? []).filter((link) => link.ref).map((link) => [link.target, link.ref as string]),
  );

  return (
    <div className={styles.body}>
      <h1 className={styles.title}>{doc.title}</h1>
      <NodeMarkdown resolved={resolved}>{doc.body}</NodeMarkdown>
    </div>
  );
}
