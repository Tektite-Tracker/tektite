import { Link } from '@tanstack/react-router';
import { Breadcrumb, Breadcrumbs as AriaBreadcrumbs } from 'react-aria-components';
import styles from './Breadcrumbs.module.scss';

export type Crumb = { label: string; ref?: string };

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <AriaBreadcrumbs className={styles.list}>
      {crumbs.map((crumb) => (
        <Breadcrumb key={crumb.ref ?? crumb.label} className={styles.item}>
          {crumb.ref ? <Link to="/nodes/$ref" params={{ ref: crumb.ref }} className={styles.link}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
        </Breadcrumb>
      ))}
    </AriaBreadcrumbs>
  );
}
