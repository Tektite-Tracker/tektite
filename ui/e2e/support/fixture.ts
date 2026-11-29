import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const human = 'human:e2e';
const agent = 'agent:e2e';

export const createFixtureRepo = (bin: string) => {
  const root = mkdtempSync(join(tmpdir(), 'tektite-e2e-'));
  const run = (actor: string, ...args: string[]) =>
    execFileSync(bin, ['--root', root, ...args], { env: { ...process.env, TKT_ACTOR: actor }, encoding: 'utf8' });
  const create = (kind: string, title: string, parent?: string, ...fields: string[]) => {
    const args = ['--json', 'new', kind, title, ...(parent ? ['--parent', parent] : []), ...fields.flatMap((field) => ['--set', field])];
    const created = JSON.parse(run(human, ...args)) as { ref: string };
    return created.ref;
  };

  execFileSync('git', ['init', '-q', root]);
  run(human, 'init', '--no-agent-snippet');

  const spec = create('spec', 'Uploads');
  const plan = create('plan', 'Retry uploads', spec);
  const retry = create('ticket', 'Retry failed uploads', plan, 'priority=high');
  const policy = create('ticket', 'Retry policy', plan, 'priority=medium');
  const shipped = create('ticket', 'Chunk large uploads', plan, 'priority=low');
  create('gap', 'No upload timeout', spec);

  run(agent, 'claim', retry);
  run(human, 'set-status', policy, 'active');
  run(human, 'set-status', shipped, 'review');
  execFileSync(bin, ['--root', root, 'attach-evidence', shipped, '--file', '-', '--claim', 'chunking works'], {
    env: { ...process.env, TKT_ACTOR: agent },
    input: 'chunked 10 files\n',
  });

  return { root, refs: { spec, plan, retry, policy, shipped } };
};
