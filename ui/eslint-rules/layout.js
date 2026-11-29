import path from 'node:path';

export const utilKinds = ['predicates', 'filters', 'selectors', 'transforms', 'comparators', 'groupers', 'formatters', 'parsers'];
export const domainFolders = ['components', 'hooks', 'utils'];

const utilFile = new RegExp(`^(${utilKinds.join('|')})(\\.test)?\\.ts$`);

const segments = (filename) => filename.split(path.sep).join('/').split('/');

export const layout = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      utilFile: 'utils/ holds only {{kinds}} (and their .test.ts files), got "{{name}}". Adding a kind is a deliberate decision.',
      utilNested: 'utils/ has no subfolders, got "{{name}}".',
      otherDomain: 'a domain never imports another domain, got "{{name}}" from domain "{{own}}".',
      domainFolder: 'a domain holds only {{folders}}, got "{{name}}".',
    },
  },
  create(context) {
    const rel = segments(context.filename);
    const own = rel[rel.lastIndexOf('src') + 1] === 'domains' ? rel[rel.lastIndexOf('src') + 2] : '';
    const checkSource = (node) => {
      const match = own && node.source && /^@\/domains\/([^/]+)/.exec(node.source.value);
      if (match && match[1] !== own) context.report({ node, messageId: 'otherDomain', data: { name: node.source.value, own } });
    };
    return {
      ImportDeclaration: checkSource,
      ExportNamedDeclaration: checkSource,
      ExportAllDeclaration: checkSource,
      Program(node) {
        const parts = segments(context.filename);
        const src = parts.lastIndexOf('src');
        if (src < 0) return;
        const rel = parts.slice(src + 1);
        if (rel[0] === 'domains' && rel.length >= 4 && !domainFolders.includes(rel[2])) {
          context.report({ node, messageId: 'domainFolder', data: { folders: domainFolders.join(', '), name: rel.slice(2).join('/') } });
        }
        const utils = rel.lastIndexOf('utils');
        if (utils < 0 || utils === rel.length - 1) return;
        const inside = rel.slice(utils + 1);
        if (inside.length > 1) {
          context.report({ node, messageId: 'utilNested', data: { name: inside.join('/') } });
        } else if (!utilFile.test(inside[0])) {
          context.report({ node, messageId: 'utilFile', data: { kinds: utilKinds.join(', '), name: inside[0] } });
        }
      },
    };
  },
};
