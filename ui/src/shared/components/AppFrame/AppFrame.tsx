import { Trans } from '@lingui/react/macro';
import { useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { Button } from '@/shared/components/Button/Button';
import styles from './AppFrame.module.scss';

type Props = {
  sidebar?: ReactNode;
  header?: ReactNode;
  detail?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};

const sidebarId = 'app-sidebar';
const mainId = 'app-main';

export function AppFrame({ sidebar, header, detail, footer, children }: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const closeOnBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) setDrawerOpen(false);
  };
  const closeOnEscape = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') setDrawerOpen(false);
  };

  return (
    <div className={styles.frame} data-drawer-open={drawerOpen || undefined} onClick={closeOnBackdrop} onKeyDown={closeOnEscape}>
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
