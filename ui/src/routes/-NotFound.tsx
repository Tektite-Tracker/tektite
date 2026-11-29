import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';

export function NotFound() {
  return (
    <section>
      <h1>
        <Trans>Page not found</Trans>
      </h1>
      <p>
        <Trans>Nothing matches this address.</Trans>
      </p>
      <Link to="/inbox">
        <Trans>Go to the Inbox</Trans>
      </Link>
    </section>
  );
}
