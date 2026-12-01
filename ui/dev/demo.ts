import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const policyFile = `---
version: 1
gates:
  - name: plans require human approval before work
    rule: plan-approval
  - name: tickets require passing evidence before done
    rule: passing-evidence
    kinds: [ticket]
---
`;

const priya = 'human:priya';
const claude = 'agent:claude';
const codex = 'agent:codex';

const passing = (suite: string, tests: number) =>
  `RUN  v3.2.4\n\n ✓ ${suite} (${tests} tests) 412ms\n\n Test Files  1 passed (1)\n      Tests  ${tests} passed (${tests})\n   Duration  1.31s\n`;
const failing = (suite: string, test: string, expected: string, received: string) =>
  `RUN  v3.2.4\n\n ❯ ${suite} (3 tests | 1 failed) 388ms\n   × ${test}\n     AssertionError: expected ${received} to be ${expected}\n\n Test Files  1 failed (1)\n      Tests  1 failed | 2 passed (3)\n   Duration  1.27s\n`;

export const createDemoRepo = (bin: string, human = 'human:dev') => {
  const root = mkdtempSync(join(tmpdir(), 'tektite-demo-'));
  const stamped = new Set<string>();
  let clock = new Date();

  const at = (daysAgo: number, time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - daysAgo);
    date.setUTCHours(hours, minutes, 0, 0);
    clock = new Date(Math.min(date.getTime(), Date.now() - 5 * 60 * 1000));
  };

  const iso = () => `${clock.toISOString().slice(0, 19)}Z`;

  const restamp = () => {
    const base = join(root, '.tektite');
    const files = [
      ...readdirSync(join(base, 'events'), { recursive: true, encoding: 'utf8' }).map((path) =>
        join(base, 'events', path),
      ),
      ...readdirSync(join(base, 'nodes'), { encoding: 'utf8' }).map((path) => join(base, 'nodes', path)),
    ].filter((path) => path.endsWith('.md') && !stamped.has(path));
    for (const path of files) {
      const text = readFileSync(path, 'utf8');
      const isEvent = path.includes(`${join(base, 'events')}/`);
      const isEvidence = text.includes('\nkind: evidence\n');
      if (isEvent || isEvidence) {
        stamped.add(path);
        writeFileSync(path, text.replace(/^(\s*at: )"[^"]*"$/m, `$1"${iso()}"`));
      }
    }
  };

  const tkt = (actor: string, args: string[], input?: string) => {
    const out = execFileSync(bin, ['--root', root, ...args], {
      env: { ...process.env, TKT_ACTOR: actor },
      encoding: 'utf8',
      input,
      stdio: ['pipe', 'pipe', 'ignore'],
    });
    restamp();
    return out;
  };

  const create = (
    actor: string,
    kind: string,
    title: string,
    parent: string | undefined,
    body: string,
    ...sets: string[]
  ) => {
    const args = [
      '--json',
      'new',
      kind,
      title,
      ...(parent ? ['--parent', parent] : []),
      ...(body ? ['--body', body] : []),
      ...sets.flatMap((field) => ['--set', field]),
    ];
    return (JSON.parse(tkt(actor, args)) as { ref: string }).ref;
  };

  const revise = (actor: string, ref: string, body: string) => tkt(actor, ['revise', ref, '--file', '-'], body);

  const evidence = (actor: string, ref: string, claim: string, command: string, exitCode: number, output: string) =>
    (
      JSON.parse(
        tkt(
          actor,
          [
            '--json',
            'attach-evidence',
            ref,
            '--file',
            '-',
            '--claim',
            claim,
            '--command',
            command,
            '--exit-code',
            String(exitCode),
          ],
          output,
        ),
      ) as { evidence: string }
    ).evidence;

  const context = (what: string, why: string, ...criteria: string[]) =>
    `### Context\n\n${what}\n\n${why}\n\n### Acceptance criteria\n\n${criteria.map((c) => `- ${c}`).join('\n')}\n`;

  execFileSync('git', ['init', '-q', root]);
  at(22, '09:00');
  tkt(human, ['init', '--no-agent-snippet']);
  mkdirSync(join(root, '.tektite'), { recursive: true });
  writeFileSync(join(root, '.tektite', 'policy.md'), policyFile);
  writeFileSync(join(root, 'README.md'), '# Harvest\n\nStock, orders and market-day sales for small farms.\n');
  execFileSync('git', ['add', 'README.md'], { cwd: root });
  execFileSync('git', ['commit', '-q', '-m', 'chore: start harvest'], {
    cwd: root,
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: 'Priya',
      GIT_AUTHOR_EMAIL: 'priya@harvest.example',
      GIT_COMMITTER_NAME: 'Priya',
      GIT_COMMITTER_EMAIL: 'priya@harvest.example',
      GIT_AUTHOR_DATE: '2026-01-01T09:00:00Z',
      GIT_COMMITTER_DATE: '2026-01-01T09:00:00Z',
    },
  });

  at(21, '09:30');
  const alerts = create(
    priya,
    'spec',
    'Reorder alerts',
    undefined,
    'Farmers lose sales when a product runs out mid-season and they only notice at the stall. Harvest should warn them early enough to restock.\n\nA farmer sets a reorder level per product. When stock falls below it, Harvest shows a warning and, for critical products, sends a text message.\n',
  );
  at(20, '10:15');
  const offline = create(
    priya,
    'spec',
    'Offline stall mode',
    undefined,
    'Market stalls often have no signal. The sales screen must keep working offline and catch up when the connection returns, without losing or double counting a sale.\n',
  );

  at(19, '11:00');
  const thresholdsBody =
    '## Approach\n\nStore a reorder level on each product and compute days of stock left from the last 14 days of sales. A product is low when stock is under its reorder level or under 3 days of cover.\n\n## Steps\n\n1. Add the reorder level to the product model.\n2. Compute days of stock left.\n3. Show a low-stock badge on the product list.\n';
  const thresholds = create(claude, 'plan', 'Low-stock thresholds', alerts, thresholdsBody);
  revise(claude, thresholds, thresholdsBody);
  at(18, '14:20');
  tkt(priya, [
    'note',
    thresholds,
    'Two things: products sold by weight need their own handling, and I would rather not email every night. Keep the first version to an in-app badge.',
  ]);
  at(18, '16:40');
  const thresholdsRevised =
    '## Approach\n\nStore a reorder level on each product and compute days of stock left from the last 14 days of sales. A product is low when stock is under its reorder level or under 3 days of cover.\n\n## Steps\n\n1. Add the reorder level to the product model.\n2. Compute days of stock left.\n3. Show a low-stock badge on the product list.\n4. Handle products sold by weight.\n\n## Out of scope\n\nA daily email summary. Revisit once the badge is in use.\n';
  revise(claude, thresholds, thresholdsRevised);
  at(17, '09:05');
  tkt(priya, ['approve', thresholds]);

  at(17, '09:40');
  const reorderLevel = create(
    priya,
    'ticket',
    'Add a reorder level to each product',
    thresholds,
    context(
      'Each product needs a reorder level the farmer can edit.',
      'It is stored in the product record and defaults to zero, meaning no alert.',
      'The product form has a reorder level field.',
      'Saving rejects negative values.',
    ),
    'priority=high',
  );
  const daysLeft = create(
    priya,
    'ticket',
    'Compute days of stock left from recent sales',
    thresholds,
    context(
      'Cover is stock divided by the average daily sales of the last 14 days.',
      'Products with no sales in that window have unlimited cover.',
      'Returns the days of stock left for a product.',
      'Returns no limit when there were no recent sales.',
    ),
    'priority=high',
  );
  const badge = create(
    priya,
    'ticket',
    'Show a low-stock badge on the product list',
    thresholds,
    '### Context\n\nThe product list is where farmers decide what to bring to market, so the warning belongs there.\n\n### Acceptance criteria\n\n- [ ] <!-- g:b1 --> low products show an amber badge\n- [ ] <!-- g:b2 --> products with no stock show a red badge\n',
    'priority=medium',
  );
  const weight = create(
    priya,
    'ticket',
    'Handle products sold by weight',
    thresholds,
    context(
      'Honey is sold by the jar but vegetables by the kilo, so a whole-number reorder level does not fit.',
      'Stock for weighed products is tracked in grams.',
      'Reorder levels for weighed products are entered in kilograms and compared in grams.',
    ),
    'priority=medium',
  );
  const digest = create(
    priya,
    'ticket',
    'Send a daily low-stock summary email',
    thresholds,
    context(
      'A morning email listing everything below its reorder level.',
      'Parked until the in-app badge has been in use for a while.',
      'One email per farm per day, only when something is low.',
    ),
    'priority=low',
  );

  at(16, '10:00');
  tkt(claude, ['claim', reorderLevel, '--ttl', '2h']);
  at(16, '10:50');
  evidence(
    claude,
    reorderLevel,
    'negative reorder levels are rejected',
    'pnpm test product-form',
    1,
    failing('product-form.test.ts', 'rejects a negative reorder level', 'true', 'false'),
  );
  at(16, '11:35');
  evidence(
    claude,
    reorderLevel,
    'reorder level saves and rejects negatives',
    'pnpm test product-form',
    0,
    passing('product-form.test.ts', 3),
  );
  tkt(claude, ['set-status', reorderLevel, 'review']);
  at(15, '09:20');
  tkt(human, ['set-status', reorderLevel, 'done']);

  at(14, '09:30');
  tkt(codex, ['claim', daysLeft, '--ttl', '2h']);
  at(14, '10:25');
  tkt(codex, [
    'note',
    daysLeft,
    'Averaging over 14 days skews badly for seasonal products that only just came into season. Using days since the first sale if it is under 14.',
  ]);
  at(14, '11:10');
  evidence(
    codex,
    daysLeft,
    'cover is computed from the last 14 days',
    'pnpm test stock-cover',
    0,
    passing('stock-cover.test.ts', 6),
  );
  tkt(codex, ['set-status', daysLeft, 'review']);
  at(13, '08:50');
  tkt(human, ['set-status', daysLeft, 'done']);

  at(13, '14:00');
  tkt(codex, ['claim', weight, '--ttl', '1h']);
  const weighGap = create(
    codex,
    'gap',
    'Weighed products cannot share one unit with counted products',
    alerts,
    'Kilos and jars are compared with the same reorder level field. The spec does not say which unit a weighed product is stored in.\n',
    'priority=high',
  );
  tkt(codex, ['link', weighGap, 'blocks', weight]);
  tkt(codex, ['release', weight]);
  at(12, '09:15');
  tkt(priya, [
    'note',
    weighGap,
    'Decision: store weighed stock in grams and show kilograms. Reorder levels for weighed products are typed in kilograms.',
  ]);
  at(12, '09:20');
  tkt(priya, ['set-status', weighGap, 'review']);

  at(11, '10:30');
  tkt(claude, ['claim', badge, '--ttl', '2h']);
  at(11, '11:50');
  evidence(
    claude,
    badge,
    'amber and red badges render on the product list',
    'pnpm test product-list',
    0,
    passing('product-list.test.tsx', 5),
  );
  tkt(claude, ['set-status', badge, 'active']);
  at(11, '12:05');
  tkt(claude, ['set-status', badge, 'review']);
  at(2, '15:00');
  tkt(human, [
    'note',
    badge,
    'Looks right on desktop. Checking the badge colours against the contrast guidelines before I close this.',
  ]);

  at(9, '10:00');
  const smsBody =
    '## Approach\n\nSend a text message when a product reaches zero stock, using a hosted SMS provider.\n\n## Steps\n\n1. Choose a provider.\n2. Send a message when stock reaches zero.\n';
  const sms = create(claude, 'plan', 'SMS notifications', alerts, smsBody);
  revise(claude, sms, smsBody);
  at(8, '09:45');
  tkt(priya, [
    'note',
    sms,
    'Texts cost money per message. Limit them to products marked critical, and at most one per product per day.',
  ]);
  at(7, '13:10');
  revise(
    claude,
    sms,
    '## Approach\n\nSend a text message when a critical product reaches zero stock, using a hosted SMS provider. At most one message per product per day.\n\n## Steps\n\n1. Let farmers mark a product as critical.\n2. Choose a provider.\n3. Send a message when a critical product reaches zero.\n',
  );
  at(7, '13:30');
  create(
    claude,
    'ticket',
    'Let farmers mark a product as critical',
    sms,
    context(
      'Only critical products trigger a text message.',
      'A checkbox on the product form.',
      'The product form has a critical checkbox.',
    ),
    'priority=medium',
  );
  create(
    claude,
    'ticket',
    'Choose an SMS provider',
    sms,
    context(
      'The provider must support sender names in Spain and Portugal.',
      'Compare cost per message and delivery reports.',
      'A short comparison is attached as a note.',
    ),
    'priority=low',
  );

  at(15, '15:30');
  const queueBody =
    '## Approach\n\nKeep a queue of sales in the browser database while offline. When the connection returns, send them in order, and let the server skip any it has already seen.\n\n## Steps\n\n1. Record sales locally when offline.\n2. Show an offline banner on the sales screen.\n3. Sync queued sales when the connection returns.\n4. Resolve conflicting stock counts after a sync.\n';
  const queue = create(human, 'plan', 'Local sales queue', offline, queueBody);
  revise(human, queue, queueBody);
  at(14, '16:00');
  tkt(priya, ['approve', queue]);

  at(10, '09:00');
  const banner = create(
    human,
    'ticket',
    'Show an offline banner on the sales screen',
    queue,
    context(
      'Farmers need to know their sales are being saved on the device, not sent.',
      'A banner at the top of the sales screen while offline.',
      'The banner appears within a second of losing the connection.',
      'The banner shows how many sales are waiting.',
    ),
    'priority=medium',
  );
  at(9, '09:30');
  tkt(human, ['claim', banner, '--ttl', '3h']);
  tkt(human, ['set-status', banner, 'active']);
  at(9, '11:40');
  evidence(
    human,
    banner,
    'banner shows and counts waiting sales',
    'pnpm test offline-banner',
    0,
    passing('offline-banner.test.tsx', 4),
  );
  tkt(human, ['set-status', banner, 'review']);
  at(8, '09:00');
  tkt(priya, ['set-status', banner, 'done']);

  at(10, '10:00');
  const record = create(
    human,
    'ticket',
    'Record sales on the device when offline',
    queue,
    context(
      'Sales go into the browser database first, whether or not there is a connection.',
      'Each sale gets a client-generated id so the server can recognise a repeat.',
      'A sale made offline survives a page reload.',
      'Each queued sale has a stable id.',
    ),
    'priority=high',
  );
  const sync = create(
    human,
    'ticket',
    'Sync queued sales when the connection returns',
    queue,
    context(
      'Send waiting sales in the order they were made.',
      'The server ignores a sale id it has already seen.',
      'Sales sync in order.',
      'Retrying after a failed sync never double counts a sale.',
    ),
    'priority=high',
  );
  const conflicts = create(
    human,
    'ticket',
    'Resolve conflicting stock counts after a sync',
    queue,
    '### Context\n\nTwo devices can sell the last crate while both are offline. After they sync, stock would go negative.\n\n### Acceptance criteria\n\n- [ ] <!-- g:c1 --> two devices selling the last crate leave stock at zero, not minus one\n- [ ] <!-- g:c2 --> the farmer sees which sale was oversold\n',
    'priority=high',
  );
  const receipts = create(
    human,
    'ticket',
    'Print receipts to a Bluetooth printer',
    queue,
    context(
      'Some farmers asked for printed receipts at the stall.',
      'Needs a native wrapper, which the team has not decided on.',
      'Receipts print from the sales screen.',
    ),
    'priority=low',
  );

  at(6, '09:00');
  tkt(codex, ['claim', sync, '--ttl', '30m']);
  tkt(codex, ['set-status', sync, 'active']);
  at(6, '09:40');
  tkt(codex, [
    'note',
    sync,
    'Ordering works. The retry path still double counts when the response is lost after the server has saved the sale.',
  ]);
  at(5, '10:00');
  tkt(human, [
    'note',
    receipts,
    'Dropping this for now: no wrapper decision, and only two farmers asked. Reopen if more ask.',
  ]);
  tkt(human, ['set-status', receipts, 'dropped']);

  at(4, '10:00');
  const overlapGap = create(
    claude,
    'gap',
    'No rule for the same product sold on two offline devices',
    offline,
    'The spec says sales must not be lost or double counted, but not what happens when two devices sell the last unit of a product while offline.\n',
    'priority=high',
  );
  tkt(claude, ['link', overlapGap, 'blocks', conflicts]);
  tkt(claude, ['link', sync, 'blocks', conflicts]);

  at(0, '07:30');
  tkt(claude, ['claim', record, '--ttl', '720h']);
  tkt(claude, ['set-status', record, 'active']);
  at(0, '07:55');
  evidence(
    claude,
    record,
    'queued sales survive a reload',
    'pnpm test sales-queue',
    1,
    failing('sales-queue.test.ts', 'keeps a queued sale after a reload', '1', '0'),
  );
  at(0, '08:00');
  tkt(claude, [
    'note',
    record,
    'The queue is written after the page unload handler, so a hard refresh loses the last sale. Writing before the sale is confirmed on screen instead.',
  ]);

  const approvedBadgeItem = evidence(
    claude,
    badge,
    'amber badge is readable on the product list',
    'pnpm test product-list',
    0,
    passing('product-list.test.tsx', 5),
  );
  tkt(human, ['close-item', `${badge}#b1`, '--evidence', approvedBadgeItem]);

  return {
    root,
    refs: {
      alerts,
      offline,
      thresholds,
      sms,
      queue,
      reorderLevel,
      daysLeft,
      badge,
      weight,
      digest,
      banner,
      record,
      sync,
      conflicts,
      receipts,
      weighGap,
      overlapGap,
    },
  };
};
