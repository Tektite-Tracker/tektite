import { useLingui } from '@lingui/react/macro';
import { useQuery } from '@tanstack/react-query';
import { showNodeOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import { ErrorState } from '@/shared/components/ErrorState/ErrorState';
import { Markdown } from '@/shared/components/Markdown/Markdown';
import { Properties } from '@/shared/components/Properties/Properties';
import { SkeletonBlock } from '@/shared/components/Skeleton/Skeleton';
import { selectPriorityName } from '@/domains/work/utils/selectors';
import styles from './Work.module.scss';

export function WorkDetail({ nodeRef }: { nodeRef: string }) {
  const { t } = useLingui();
  const node = useQuery(showNodeOptions({ path: { ref: nodeRef } }));

  if (node.isError) return <ErrorState error={node.error} onRetry={() => void node.refetch()} />;
  if (!node.data) return <SkeletonBlock />;

  const doc = node.data;
  return (
    <div className={styles.detail}>
      <h2 className={styles.detailTitle}>{doc.title}</h2>
      <Properties
        label={t`Properties`}
        items={[
          { label: t`Kind`, value: doc.kind },
          { label: t`Status`, value: doc.status },
          { label: t`Priority`, value: selectPriorityName(doc.fields.priority) || '-' },
          { label: t`Parent`, value: doc.parent || '-' },
        ]}
      />
      <Markdown>{doc.body}</Markdown>
    </div>
  );
}
