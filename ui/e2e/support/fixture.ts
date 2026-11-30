import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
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

const human = 'human:e2e';
const agent = 'agent:e2e';

export const createFixtureRepo = (bin: string) => {
  const root = mkdtempSync(join(tmpdir(), 'tektite-e2e-'));
  const run = (actor: string, ...args: string[]) =>
    execFileSync(bin, ['--root', root, ...args], { env: { ...process.env, TKT_ACTOR: actor }, encoding: 'utf8' });
  const create = (kind: string, title: string, parent?: string, ...fields: string[]) => {
    const body = fields.find((field) => field.startsWith('body='))?.slice('body='.length);
    const sets = fields.filter((field) => !field.startsWith('body='));
    const args = [
      '--json',
      'new',
      kind,
      title,
      ...(parent ? ['--parent', parent] : []),
      ...(body ? ['--body', body] : []),
      ...sets.flatMap((field) => ['--set', field]),
    ];
    const created = JSON.parse(run(human, ...args)) as { ref: string };
    return created.ref;
  };

  execFileSync('git', ['init', '-q', root]);
  run(human, 'init', '--no-agent-snippet');
  mkdirSync(join(root, '.tektite'), { recursive: true });
  writeFileSync(join(root, '.tektite', 'policy.md'), policyFile);

  const spec = create('spec', 'Uploads');
  const plan = create('plan', 'Retry uploads', spec);
  const approveMe = create('plan', 'Approve me', spec);
  const revised = create('plan', 'Revised plan', spec, 'body=First draft\n');
  const approvable = create('plan', 'Approvable plan', spec, 'body=Only draft\n');
  create('ticket', 'Held ticket', revised);
  const releaseMe = create('ticket', 'Release me', plan, 'priority=low');
  const retry = create('ticket', 'Retry failed uploads', plan, 'priority=high');
  const policy = create(
    'ticket',
    'Retry policy',
    plan,
    'priority=medium',
    `body=See [[${retry}]] and [[missing-000]] for context.\n\n<script>alert(1)</script>`,
  );
  const shipped = create('ticket', 'Chunk large uploads', plan, 'priority=low');
  const gap = create('gap', 'No upload timeout', spec);
  const leased = create('ticket', 'Agent held ticket', plan);
  const gated = create('ticket', 'Held by a gap', plan);
  const itemHost = create('ticket', 'Has an open item', plan, 'body=- [ ] <!-- g:g1 --> cover the timeout\n');

  run(human, 'approve', plan);
  run(human, 'link', gap, 'blocks', gated);
  execFileSync(
    bin,
    [
      '--root',
      root,
      'attach-evidence',
      itemHost,
      '--file',
      '-',
      '--claim',
      'timeout covered',
      '--command',
      'go test',
      '--exit-code',
      '0',
    ],
    { env: { ...process.env, TKT_ACTOR: agent }, input: 'ok\n' },
  );
  const revise = (ref: string, body: string) =>
    execFileSync(bin, ['--root', root, 'revise', ref, '--file', '-'], {
      env: { ...process.env, TKT_ACTOR: agent },
      input: body,
    });
  revise(revised, 'First draft\n');
  run(human, 'approve', revised);
  revise(revised, 'Second draft\n');
  revise(approvable, 'Only draft\n');
  run(agent, 'claim', retry);
  run(agent, 'claim', releaseMe);
  run('agent:other', 'claim', leased);
  run(human, 'claim', policy);
  run(human, 'set-status', policy, 'active');
  run(human, 'set-status', shipped, 'review');
  execFileSync(bin, ['--root', root, 'attach-evidence', shipped, '--file', '-', '--claim', 'chunking works'], {
    env: { ...process.env, TKT_ACTOR: agent },
    input: 'chunked 10 files\n',
  });

  const longOutput = Array.from({ length: 20 }, (_, index) => `line ${index + 1}`).join('\n');
  execFileSync(
    bin,
    [
      '--root',
      root,
      'attach-evidence',
      shipped,
      '--file',
      '-',
      '--claim',
      'full suite fails',
      '--command',
      'go test ./...',
      '--exit-code',
      '1',
    ],
    { env: { ...process.env, TKT_ACTOR: agent }, input: `${longOutput}\n` },
  );

  return { root, refs: { spec, plan, gap, approveMe, revised, approvable, releaseMe, retry, policy, shipped } };
};
