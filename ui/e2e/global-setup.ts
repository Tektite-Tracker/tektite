import { execFileSync, spawn, type ChildProcess } from 'node:child_process';
import { rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createFixtureRepo } from './support/fixture';
import { freePort, waitFor } from './support/ports';

const uiDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const repoDir = join(uiDir, '..');

const stop = (child: ChildProcess) => {
  if (child.pid !== undefined && child.exitCode === null) {
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch {
      child.kill('SIGTERM');
    }
  }
};

export default async function globalSetup() {
  const bin = join(repoDir, 'bin', 'tektite');
  execFileSync('go', ['build', '-o', bin, './cmd/tektite'], { cwd: repoDir, stdio: 'inherit' });
  execFileSync('pnpm', ['codegen'], { cwd: uiDir, stdio: 'inherit' });

  const fixture = createFixtureRepo(bin);
  const apiPort = await freePort();
  const uiPort = await freePort();
  const apiUrl = `http://127.0.0.1:${apiPort}`;
  const uiUrl = `http://127.0.0.1:${uiPort}`;

  const server = spawn(
    bin,
    ['--root', fixture.root, 'serve', '--addr', `127.0.0.1:${apiPort}`, '--actor', 'human:e2e', '--cors-origin', uiUrl],
    {
      detached: true,
      stdio: 'inherit',
    },
  );
  const vite = spawn('pnpm', ['exec', 'vite', '--host', '127.0.0.1', '--port', String(uiPort), '--strictPort'], {
    cwd: uiDir,
    detached: true,
    stdio: 'inherit',
    env: { ...process.env, VITE_API_URL: apiUrl },
  });

  const teardown = () => {
    stop(vite);
    stop(server);
    rmSync(fixture.root, { recursive: true, force: true });
  };

  try {
    await waitFor(`${apiUrl}/api/v1/status`);
    await waitFor(uiUrl);
  } catch (error) {
    teardown();
    throw error;
  }

  process.env.E2E_UI_URL = uiUrl;
  process.env.E2E_API_URL = apiUrl;
  process.env.E2E_REFS = JSON.stringify(fixture.refs);

  return teardown;
}
