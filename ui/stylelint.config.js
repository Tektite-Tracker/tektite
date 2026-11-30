const spacing = /^(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left)(-[a-z]+)*$/;
const colors =
  /^(color|background|background-color|border|border-color|border-(top|right|bottom|left)(-color)?|outline|outline-color|fill|stroke|caret-color|text-decoration-color)$/;
const literalSpacing = /(^|\s)-?(\d*\.)?\d+(px|rem|em)\b/;
const literalColor =
  /#[0-9a-f]{3,8}\b|\b(rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|hwb)\(|\b(white|black|red|green|blue|gray|grey|orange|yellow|purple|pink)\b/i;

export default {
  extends: ['stylelint-config-standard-scss'],
  ignoreFiles: ['dist/**', 'node_modules/**', 'src/shared/api/generated/**'],
  rules: {
    'selector-class-pattern': ['^[a-z][a-zA-Z0-9]*$', { message: 'Class names in modules are camelCase' }],
    'custom-property-pattern': [
      '^(tektite-.+|trigger-width)$',
      { message: 'Custom properties start with tektite- (react-aria injects trigger-width)' },
    ],
    'selector-max-id': 0,
    'declaration-no-important': true,
    'max-nesting-depth': [3, { ignoreAtRules: ['include', 'media'] }],
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global', 'local'] }],
    'property-no-unknown': [true, { ignoreProperties: ['composes'] }],
    'scss/at-extend-no-missing-placeholder': true,
    'declaration-block-no-redundant-longhand-properties': null,
    'declaration-property-value-disallowed-list': [
      {
        [`/${spacing.source}/`]: [literalSpacing],
        [`/${colors.source}/`]: [literalColor],
        '/^border-radius$|^border-.*-radius$/': [literalSpacing],
        '/^(box-shadow|text-shadow)$/': [/^(?!var\(|none$|inherit$).+/],
        'z-index': [/^-?\d+$/],
      },
      { message: 'Use a design token (var(--...)) instead of a literal value' },
    ],
  },
  overrides: [
    {
      files: ['src/shared/styles/tokens.scss', 'src/shared/styles/_themes.scss', 'src/shared/styles/_mixins.scss'],
      rules: { 'declaration-property-value-disallowed-list': null },
    },
  ],
};
