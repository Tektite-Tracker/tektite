import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import type { View } from '@/domains/views/utils/parsers';

type Props = { view: View; className?: string; activeClassName?: string; children: ReactNode };

export function ViewLink({ view, className, activeClassName, children }: Props) {
  return view.screen === 'work' ? (
    <Link to="/work" search={view.search} className={className} activeProps={{ className: activeClassName }}>
      {children}
    </Link>
  ) : view.screen === 'board' ? (
    <Link to="/board" search={view.search} className={className} activeProps={{ className: activeClassName }}>
      {children}
    </Link>
  ) : (
    <Link to="/inbox" search={view.search} className={className} activeProps={{ className: activeClassName }}>
      {children}
    </Link>
  );
}
