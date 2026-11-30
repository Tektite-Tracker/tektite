export const transInJsx = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: { trans: 'Use <Trans> for text inside JSX; keep t for attributes, props and plain code.' },
  },
  create(context) {
    return {
      JSXExpressionContainer(node) {
        const { expression, parent } = node;
        const isChild = parent.type === 'JSXElement' || parent.type === 'JSXFragment';
        if (
          isChild &&
          expression.type === 'TaggedTemplateExpression' &&
          expression.tag.type === 'Identifier' &&
          expression.tag.name === 't'
        ) {
          context.report({ node, messageId: 'trans' });
        }
      },
    };
  },
};
