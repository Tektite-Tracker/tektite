import path from 'node:path';

export const utilKinds = [
  'predicates',
  'filters',
  'selectors',
  'transforms',
  'comparators',
  'groupers',
  'formatters',
  'parsers',
];
export const utilTopics = ['api', 'diff', 'dom', 'fp', 'form', 'storage', 'time'];
export const domainFolders = ['components', 'hooks', 'utils'];
export const sharedFolders = ['api', 'components', 'hooks', 'i18n', 'styles', 'utils'];

const fileOf = (names) => new RegExp(`^(${names.join('|')})(\\.test)?\\.ts$`);
const kindFile = fileOf(utilKinds);
const topicFile = fileOf(utilTopics);

const segments = (filename) => filename.split(path.sep).join('/').split('/');

export const layout = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      utilFile:
        'utils/ holds only {{kinds}} (and their .test.ts files), got "{{name}}". Adding one is a deliberate decision.',
      utilNested: 'utils/ has no subfolders, got "{{name}}".',
      domainFolder: 'a domain holds only {{folders}}, got "{{name}}".',
      sharedFolder: 'shared holds only {{folders}}, got "{{name}}". Group by kind, not by feature.',
      hookNested: 'hooks/ has no subfolders, got "{{name}}".',
    },
  },
  create(context) {
    return {
      Program(node) {
        const parts = segments(context.filename);
        const src = parts.lastIndexOf('src');
        if (src < 0) return;
        const rel = parts.slice(src + 1);
        if (rel[0] === 'domains' && rel.length >= 4 && !domainFolders.includes(rel[2])) {
          context.report({
            node,
            messageId: 'domainFolder',
            data: { folders: domainFolders.join(', '), name: rel.slice(2).join('/') },
          });
        }
        if (rel[0] === 'shared' && rel.length >= 3 && !sharedFolders.includes(rel[1])) {
          context.report({
            node,
            messageId: 'sharedFolder',
            data: { folders: sharedFolders.join(', '), name: rel.slice(1).join('/') },
          });
        }
        const hooks = rel.lastIndexOf('hooks');
        if (hooks >= 0 && rel.length - hooks > 2) {
          context.report({ node, messageId: 'hookNested', data: { name: rel.slice(hooks + 1).join('/') } });
        }
        const utils = rel.lastIndexOf('utils');
        if (utils < 0 || utils === rel.length - 1) return;
        const inside = rel.slice(utils + 1);
        if (inside.length > 1) {
          context.report({ node, messageId: 'utilNested', data: { name: inside.join('/') } });
        } else if (!(rel[0] === 'shared' ? topicFile : kindFile).test(inside[0])) {
          context.report({
            node,
            messageId: 'utilFile',
            data: { kinds: (rel[0] === 'shared' ? utilTopics : utilKinds).join(', '), name: inside[0] },
          });
        }
      },
    };
  },
};
