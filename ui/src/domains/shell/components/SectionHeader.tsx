import { Link } from '@tanstack/react-router';
import { useSections, type SectionId } from '@/domains/shell/hooks/useSections';
import { cx } from '@/shared/utils/dom';
import styles from './SectionHeader.module.scss';

export function SectionHeader({ id }: { id: SectionId }) {
  const sections = useSections();
  const section = sections.find((entry) => entry.id === id);

  return section ? (
    <div className={styles.header}>
      <span className={styles.title}>{section.label}</span>
      {section.tabs.length > 1 ? (
        <nav className={styles.tabs} aria-label={section.label}>
          {section.tabs.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              className={styles.tab}
              activeProps={{ className: cx(styles.tab, styles.current) }}
              activeOptions={{ exact: tab.to === '/specs' }}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  ) : null;
}

export const DashboardHeader = () => <SectionHeader id="dashboard" />;
export const ActivityHeader = () => <SectionHeader id="activity" />;
export const SpecsHeader = () => <SectionHeader id="specs" />;
export const SettingsHeader = () => <SectionHeader id="settings" />;
