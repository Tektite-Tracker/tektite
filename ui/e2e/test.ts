import { expect, test } from '@playwright/test';

export const refs = () =>
  JSON.parse(process.env.E2E_REFS ?? '{}') as Record<
    'spec' | 'plan' | 'gap' | 'approveMe' | 'revised' | 'approvable' | 'releaseMe' | 'retry' | 'policy' | 'shipped',
    string
  >;

export { expect, test };
