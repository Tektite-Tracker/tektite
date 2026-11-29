import { ESLint } from 'eslint';

const eslint = new ESLint({ cwd: new URL('..', import.meta.url).pathname });
const root = new URL('../src/', import.meta.url).pathname;

const cases = [
  ['shared may import shared', 'shared/utils/predicates.ts', "import { x } from '@/shared/other/thing';\nexport const y = x;\n", false],
  ['shared must not import a domain', 'shared/api/client.ts', "import { x } from '@/domains/nodes/utils/predicates';\nexport const y = x;\n", true],
  ['shared must not import a route', 'shared/api/client.ts', "import { x } from '@/routes/App';\nexport const y = x;\n", true],
  ['a domain may import shared', 'domains/nodes/hooks/useNode.ts', "import { x } from '@/shared/api/client';\nexport const y = x;\n", false],
  ['a domain may import itself through the alias', 'domains/nodes/components/Row.tsx', "import { x } from '@/domains/nodes/utils/predicates';\nexport const y = x;\n", false],
  ['a domain must not import a route', 'domains/nodes/hooks/useNode.ts', "import { x } from '@/routes/App';\nexport const y = x;\n", true],
  ['a domain must not import another domain', 'domains/nodes/hooks/useNode.ts', "import { x } from '@/domains/work/utils/filters';\nexport const y = x;\n", true],
  ['a domain must not reach another domain by a relative path', 'domains/nodes/hooks/useNode.ts', "import { x } from '../../work/utils/filters';\nexport const y = x;\n", true],
  ['routes may import domains and shared', 'routes/Inbox.tsx', "import { x } from '@/domains/nodes/utils/predicates';\nimport { y } from '@/shared/api/client';\nexport const z = [x, y];\n", false],
  ['a domain holds components, hooks and utils', 'domains/nodes/models/node.ts', 'export const x = 1;\n', true],
  ['utils may hold a kind file', 'domains/nodes/utils/predicates.ts', 'export const x = 1;\n', false],
  ['utils may hold a kind test', 'shared/utils/formatters.test.ts', 'export const x = 1;\n', false],
  ['utils rejects any other file', 'domains/nodes/utils/helpers.ts', 'export const x = 1;\n', true],
  ['utils rejects a per-feature file', 'shared/utils/blocked.ts', 'export const x = 1;\n', true],
  ['utils has no subfolders', 'shared/utils/extra/predicates.ts', 'export const x = 1;\n', true],
];

const failures = [];
for (const [title, file, code, shouldFail] of cases) {
  const [result] = await eslint.lintText(code, { filePath: `${root}${file}` });
  const rules = result.messages.filter((m) => m.ruleId === 'no-restricted-imports' || m.ruleId === 'tektite/layout');
  if ((rules.length > 0) !== shouldFail) failures.push(`${title}: expected ${shouldFail ? 'an error' : 'no error'}, got ${JSON.stringify(result.messages.map((m) => m.message))}`);
}
if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`${cases.length} lint rule checks passed`);
