import { execFileSync, spawn, type ChildProcess } from 'node:child_process';
import { rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createFixtureRepo } from '../e2e/support/fixture.ts';

const uiDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const repoDir = join(uiDir, '..');
const bin = join(repoDir, 'bin', 'tektite');
const actor = process.env.TKT_DEV_ACTOR ?? 'human:dev';
const apiPort = process.env.TKT_DEV_API_PORT ?? '7878';
const uiPort = process.env.TKT_DEV_UI_PORT ?? '5173';
const apiUrl = `http://127.0.0.1:${apiPort}`;

execFileSync('go', ['build', '-o', bin, './cmd/tektite'], { cwd: repoDir, stdio: 'inherit' });
execFileSync('pnpm', ['codegen'], { cwd: uiDir, stdio: 'inherit' });

const fixture = createFixtureRepo(bin, actor);
console.log(`Seeded a throwaway repository at ${fixture.root} (deleted when you stop)`);

const children: ChildProcess[] = [];
const stop = () => {
  for (const child of children) {
    if (child.exitCode === null) child.kill('SIGTERM');
  }
  rmSync(fixture.root, { recursive: true, force: true });
};

const server = spawn(
  bin,
  [
    '--root',
    fixture.root,
    'serve',
    '--addr',
    `127.0.0.1:${apiPort}`,
    '--actor',
    actor,
    '--cors-origin',
    `http://localhost:${uiPort}`,
  ],
  { stdio: 'inherit' },
);
const vite = spawn('pnpm', ['exec', 'vite', '--port', uiPort, '--strictPort'], {
  cwd: uiDir,
  stdio: 'inherit',
  env: { ...process.env, VITE_API_URL: apiUrl },
});
children.push(server, vite);

const quit = () => {
  stop();
  process.exit(0);
};
process.on('SIGINT', quit);
process.on('SIGTERM', quit);
for (const child of children) {
  child.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      stop();
      process.exit(code);
    }
  });
}
