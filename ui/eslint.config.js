import js from '@eslint/js';
import importPlugin from 'eslint-plugin-import';
import lingui from 'eslint-plugin-lingui';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { cssModulePairing } from './eslint-rules/css-module-pairing.js';
import { earlyReturn } from './eslint-rules/early-return.js';
import { transInJsx } from './eslint-rules/trans-in-jsx.js';
import { layout } from './eslint-rules/layout.js';

const restrict = (patterns, message) => ({
  'no-restricted-imports': ['error', { patterns: [{ group: patterns, message }] }],
});

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'test-results/**',
      'playwright-report/**',
      'node_modules/**',
      'src/shared/api/generated/**',
      'src/routeTree.gen.ts',
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  lingui.configs['flat/recommended'],
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    settings: {
      'import/extensions': ['.ts', '.tsx'],
      'import/parsers': { '@typescript-eslint/parser': ['.ts', '.tsx'] },
      'import/resolver': { typescript: { project: './tsconfig.json' } },
    },
    plugins: { import: importPlugin, 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'import/no-cycle': 'error',
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      quotes: ['error', 'single', { avoidEscape: true }],
      'import/order': [
        'warn',
        {
          groups: [['builtin', 'external'], 'internal', ['parent', 'sibling', 'index']],
          pathGroups: [{ pattern: '@/**', group: 'internal', position: 'after' }],
          'newlines-between': 'never',
        },
      ],
    },
  },
  {
    files: ['*.js', 'eslint-rules/**/*.js', 'e2e/**/*.ts', 'playwright.config.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      tektite: {
        rules: {
          layout,
          'early-return': earlyReturn,
          'trans-in-jsx': transInJsx,
          'css-module-pairing': cssModulePairing,
        },
      },
    },
    rules: {
      'tektite/css-module-pairing': 'error',
      'tektite/layout': 'error',
      'tektite/early-return': 'error',
      'tektite/trans-in-jsx': 'error',
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: restrict(
      ['@/domains/**', '@/routes/**', '**/domains/**', '**/routes/**'],
      'shared never imports a domain or a route',
    ),
  },
  {
    files: ['src/domains/**/*.{ts,tsx}'],
    rules: restrict(
      ['@/routes/**', '**/routes/**', '../../*'],
      'a domain imports shared and other domains, never routes, and uses the @ alias instead of going up two folders',
    ),
  },
);
