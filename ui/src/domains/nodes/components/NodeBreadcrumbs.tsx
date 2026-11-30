import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Breadcrumb, Breadcrumbs } from 'react-aria-components';
import { toCrumbs } from '@/domains/nodes/utils/transforms';
import { listNodesOptions, showNodeOptions } from '@/shared/api/generated/@tanstack/react-query.gen';
import styles from './NodeBreadcrumbs.module.scss';

export function NodeBreadcrumbs({ params }: { params: Record<string, string> }) {
  const node = useQuery(showNodeOptions({ path: { ref: params.ref ?? '' } }));
  const all = useQuery(listNodesOptions({ query: { superseded: true } }));
  const titles = new Map((all.data ?? []).map((item) => [item.ref, item.title]));
  const crumbs = node.data ? toCrumbs(node.data, node.data.ancestors ?? [], titles) : [];

  return node.data ? (
    <Breadcrumbs className={styles.list}>
      {crumbs.map((crumb) => (
        <Breadcrumb key={crumb.ref ?? crumb.label} className={styles.item}>
          {crumb.ref ? (
            <Link to="/nodes/$ref" params={{ ref: crumb.ref }} className={styles.link}>
              {crumb.label}
            </Link>
          ) : (
            <span aria-current="page">{crumb.label}</span>
          )}
        </Breadcrumb>
      ))}
    </Breadcrumbs>
  ) : null;
}
