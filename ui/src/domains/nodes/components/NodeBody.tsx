import { useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import type { ShowDoc } from '@/shared/api/generated/types.gen';
import { Markdown } from '@/shared/components/Markdown/Markdown';
import styles from './Node.module.scss';

export function NodeBody({ doc }: { doc: ShowDoc }) {
  const { t } = useLingui();
  const resolved = new Map((doc.links ?? []).filter((link) => link.ref).map((link) => [link.target, link.ref as string]));

  const renderWikilink = (target: string, label: ReactNode) => {
    const ref = resolved.get(target);
    if (!ref) {
      return (
        <span className={styles.warning} title={t`This link points to a node that does not exist`}>
          {label}
        </span>
      );
    }
    return (
      <Link to="/nodes/$ref" params={{ ref }}>
        {label}
      </Link>
    );
  };

  return (
    <div className={styles.body}>
      <h1 className={styles.title}>{doc.title}</h1>
      <Markdown renderWikilink={renderWikilink}>{doc.body}</Markdown>
    </div>
  );
}
