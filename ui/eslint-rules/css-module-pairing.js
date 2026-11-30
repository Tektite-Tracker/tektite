import path from 'node:path';

export const cssModulePairing = {
  meta: {
    type: 'problem',
    schema: [],
    messages: { pair: 'One component, one style module: import only ./{{name}}.module.scss from {{file}}.' },
  },
  create(context) {
    const file = path.basename(context.filename);
    const name = file.replace(/\.[^.]+$/, '');
    return {
      ImportDeclaration(node) {
        const source = String(node.source.value);
        if (source.endsWith('.module.scss') && source !== `./${name}.module.scss`) {
          context.report({ node, messageId: 'pair', data: { name, file } });
        }
      },
    };
  },
};
