import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { Icon } from '@/shared/components/Icon/Icon';
import { Button } from '@/shared/components/Button/Button';
import { SavedViews } from '@/domains/views/components/SavedViews';
import { useScreens, type ScreenPath } from '@/domains/shell/hooks/useScreens';
import { cx } from '@/shared/utils/dom';
import styles from './Sidebar.module.scss';

type Props = {
  title: string;
  badges?: Partial<Record<ScreenPath, number>>;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onOpenSettings: () => void;
};

export function Sidebar({ title, badges = {}, collapsed, onToggleCollapsed, onOpenSettings }: Props) {
  const { t } = useLingui();
  const screens = useScreens();
  const toggleLabel = collapsed ? t`Expand the sidebar` : t`Collapse the sidebar`;

  return (
    <nav className={cx(styles.nav, collapsed && styles.collapsed)} aria-label={t`Screens`}>
      <p className={styles.title}>{title}</p>
      <ul className={styles.list}>
        {screens.map((screen) => {
          const label = screen.label;
          const badge = badges[screen.to];
          return (
            <li key={screen.to}>
              <Link
                to={screen.to}
                className={styles.link}
                activeProps={{ className: styles.active }}
                title={label}
                aria-label={badge ? `${label} (${badge})` : label}
              >
                <Icon name={screen.icon} />
                <span className={styles.label}>{label}</span>
                {badge ? <span className={styles.badge}>{badge}</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
      {collapsed ? null : <SavedViews linkClassName={styles.link} activeClassName={styles.active} />}
      <Button onPress={onOpenSettings}>
        <Icon name="settings" />
        <span className={styles.label}>
          <Trans>Settings</Trans>
        </span>
      </Button>
      <Button onPress={onToggleCollapsed} aria-expanded={!collapsed}>
        {toggleLabel}
      </Button>
    </nav>
  );
}
