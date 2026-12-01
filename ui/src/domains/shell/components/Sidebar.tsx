import { Trans, useLingui } from '@lingui/react/macro';
import { Link, useRouterState } from '@tanstack/react-router';
import { Icon } from '@/shared/components/Icon/Icon';
import { Button } from '@/shared/components/Button/Button';
import { SavedViews } from '@/domains/views/components/SavedViews';
import { useSections, type SectionId } from '@/domains/shell/hooks/useSections';
import { selectActiveSection } from '@/domains/shell/utils/selectors';
import { cx } from '@/shared/utils/dom';
import styles from './Sidebar.module.scss';

type Props = {
  title: string;
  badges?: Partial<Record<SectionId, number>>;
  collapsed: boolean;
  onToggleCollapsed: () => void;
};

export function Sidebar({ title, badges = {}, collapsed, onToggleCollapsed }: Props) {
  const { t } = useLingui();
  const sections = useSections();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const current = selectActiveSection(pathname, sections)?.id;
  const toggleLabel = collapsed ? t`Expand the sidebar` : t`Collapse the sidebar`;
  const main = sections.filter((section) => section.id !== 'settings');
  const settings = sections.filter((section) => section.id === 'settings');

  const renderLink = (section: (typeof sections)[number]) => {
    const badge = badges[section.id];
    return (
      <li key={section.id}>
        <Link
          to={section.home}
          className={cx(styles.link, current === section.id && styles.active)}
          title={section.label}
          aria-label={badge ? `${section.label} (${badge})` : section.label}
          aria-current={current === section.id ? 'page' : undefined}
        >
          <Icon name={section.icon} />
          <span className={styles.label}>{section.label}</span>
          {badge ? <span className={styles.badge}>{badge}</span> : null}
        </Link>
      </li>
    );
  };

  return (
    <nav className={cx(styles.nav, collapsed && styles.collapsed)} aria-label={t`Screens`}>
      <p className={styles.title}>{title}</p>
      <ul className={styles.list}>{main.map(renderLink)}</ul>
      {collapsed ? null : <SavedViews linkClassName={styles.link} activeClassName={styles.active} />}
      <ul className={cx(styles.list, styles.bottom)}>{settings.map(renderLink)}</ul>
      <Button className={styles.toggle} onPress={onToggleCollapsed} aria-expanded={!collapsed} aria-label={toggleLabel}>
        <Icon name={collapsed ? 'expand' : 'collapse'} />
        <span className={styles.label}>
          <Trans>Collapse</Trans>
        </span>
      </Button>
    </nav>
  );
}
