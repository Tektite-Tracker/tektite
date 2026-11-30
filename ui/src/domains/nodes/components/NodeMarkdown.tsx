import { useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { parseWikilinkTarget } from '@/domains/nodes/utils/parsers';
import { isWikilinkUrl } from '@/domains/nodes/utils/predicates';
import { remarkWikilinks } from '@/domains/nodes/utils/transforms';
import { Markdown } from '@/shared/components/Markdown/Markdown';
import styles from './Node.module.scss';

type Props = { children: string; resolved?: ReadonlyMap<string, string> };

export function NodeMarkdown({ children, resolved }: Props) {
  const { t } = useLingui();

  const renderLink = (href: string | undefined, label: ReactNode) => {
    const target = parseWikilinkTarget(href);
    const ref = target === null || resolved === undefined ? undefined : resolved.get(target);
    return target === null ? null : resolved === undefined ? (
      <>{label}</>
    ) : ref ? (
      <Link to="/nodes/$ref" params={{ ref }}>
        {label}
      </Link>
    ) : (
      <span className={styles.warning} title={t`This link points to a node that does not exist`}>
        {label}
      </span>
    );
  };

  return (
    <Markdown plugins={[remarkWikilinks]} allowUrl={isWikilinkUrl} renderLink={renderLink}>
      {children}
    </Markdown>
  );
}
