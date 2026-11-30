import { Trans } from '@lingui/react/macro';
import { useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { Button } from '@/shared/components/Button/Button';
import { cx } from '@/shared/utils/dom';
import styles from './AppFrame.module.scss';

type Props = {
  sidebar?: ReactNode;
  header?: ReactNode;
  detail?: ReactNode;
  footer?: ReactNode;
  closeOn?: string;
  sidebarCollapsed?: boolean;
  children: ReactNode;
};

const sidebarId = 'app-sidebar';
const mainId = 'app-main';

export function AppFrame({ sidebar, header, detail, footer, closeOn = '', sidebarCollapsed, children }: Props) {
  const [openFor, setOpenFor] = useState<string | null>(null);
  const drawerOpen = openFor === closeOn;
  const setDrawerOpen = (next: boolean | ((open: boolean) => boolean)) =>
    setOpenFor((current) => ((typeof next === 'function' ? next(current === closeOn) : next) ? closeOn : null));

  const closeOnBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) setDrawerOpen(false);
  };
  const closeOnEscape = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') setDrawerOpen(false);
  };

  return (
    <div
      className={cx(styles.frame, drawerOpen && styles.drawerOpen, sidebarCollapsed && styles.sidebarCollapsed)}
      onClick={closeOnBackdrop}
      onKeyDown={closeOnEscape}
    >
      <a className={styles.skip} href={`#${mainId}`}>
        <Trans>Skip to content</Trans>
      </a>
      {sidebar ? (
        <aside id={sidebarId} className={styles.sidebar}>
          {sidebar}
        </aside>
      ) : null}
      <header className={styles.header}>
        {sidebar ? (
          <Button aria-controls={sidebarId} aria-expanded={drawerOpen} onPress={() => setDrawerOpen((open) => !open)}>
            <Trans>Menu</Trans>
          </Button>
        ) : null}
        {header}
      </header>
      <main id={mainId} className={styles.main} tabIndex={-1}>
        {children}
      </main>
      {detail ? <aside className={styles.detail}>{detail}</aside> : null}
      {footer ? <footer className={styles.footer}>{footer}</footer> : null}
    </div>
  );
}
