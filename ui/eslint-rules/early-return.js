const exits = new Set(['ReturnStatement', 'ContinueStatement']);

const endsWithExit = (statement) => {
  const last = statement.type === 'BlockStatement' ? statement.body[statement.body.length - 1] : statement;
  return last !== undefined && exits.has(last.type);
};

export const earlyReturn = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: { early: 'No early returns or continues: use if/else, a ternary or a wrapping condition.' },
  },
  create(context) {
    return {
      IfStatement(node) {
        if (node.alternate === null && endsWithExit(node.consequent)) context.report({ node, messageId: 'early' });
      },
    };
  },
};
