import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import airbnbExtended from 'eslint-config-airbnb-extended';
import globals from 'globals';

const tsconfigRootDir = dirname(fileURLToPath(import.meta.url));

const mapConfigToFiles = (configs, files) => configs.map((config) => ({
  ...config,
  files,
}));

const webFiles = ['apps/web/**/*.{js,jsx,ts,tsx}', 'apps/web/**/*.d.ts'];
const nodeFiles = [
  'apps/api/**/*.{js,ts,cts,mts}',
  'packages/**/*.{js,ts,cts,mts}',
  'apps/web/*.{js,ts,cts,mts}',
  'apps/web/**/*.{config.js,config.cjs,config.mjs,config.ts}',
  'apps/web/playwright.config.ts',
  'apps/web/postcss.config.js',
  'apps/web/tailwind.config.js',
  'apps/web/next.config.js',
  'apps/web/middleware.ts',
  'apps/web/src/app/api/**/*.{ts,tsx}',
  'apps/web/src/lib/**/*.{ts,tsx}',
];
const apiFiles = ['apps/api/**/*.{js,ts,cts,mts}'];
const apiCliFiles = [
  'apps/api/src/database/**/*.{js,ts}',
  'apps/api/src/scripts/**/*.{js,ts}',
];
const testFiles = [
  '**/*.test.{js,jsx,ts,tsx}',
  '**/*.spec.{js,jsx,ts,tsx}',
  'apps/api/test/**/*.{js,ts}',
];

export default [
  {
    name: 'ignores',
    ignores: [
      '**/node_modules/**',
      '**/.next/**',
      '**/dist/**',
      '**/build/**',
      '**/coverage/**',
      '.turbo/**',
      '.trash/**',
      'apps/web/next-env.d.ts',
      'packages/api-client/src/generated/**',
    ],
  },
  airbnbExtended.plugins.stylistic,
  airbnbExtended.plugins.importX,
  airbnbExtended.plugins.node,
  airbnbExtended.plugins.react,
  airbnbExtended.plugins.reactHooks,
  airbnbExtended.plugins.reactA11y,
  airbnbExtended.plugins.next,
  airbnbExtended.plugins.typescriptEslint,
  ...airbnbExtended.configs.base.recommended,
  ...airbnbExtended.extensions.base.typescript,
  ...mapConfigToFiles(
    [...airbnbExtended.configs.react.recommended, ...airbnbExtended.configs.react.typescript],
    webFiles,
  ),
  ...mapConfigToFiles(
    [...airbnbExtended.configs.next.recommended, ...airbnbExtended.configs.next.typescript],
    webFiles,
  ),
  ...mapConfigToFiles(airbnbExtended.configs.node.recommended, nodeFiles),
  {
    name: 'globals-browser',
    files: webFiles,
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  {
    name: 'globals-node',
    files: nodeFiles,
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    name: 'import-settings',
    settings: {
      'import-x/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: [
            './tsconfig.json',
            './apps/*/tsconfig.json',
            './packages/shared-types/tsconfig.json',
            './packages/api-client/tsconfig.json',
          ],
        },
      },
    },
    rules: {
      'n/no-unsupported-features/node-builtins': 'off',
      '@stylistic/max-len': [
        'error',
        {
          code: 100,
          tabWidth: 2,
          ignoreStrings: true,
          ignoreTemplateLiterals: true,
          ignoreComments: true,
          ignoreRegExpLiterals: true,
        },
      ],
      'react/require-default-props': 'off',
      '@stylistic/jsx-quotes': 'off',
      '@stylistic/operator-linebreak': 'off',
      '@stylistic/implicit-arrow-linebreak': 'off',
      '@stylistic/function-paren-newline': 'off',
      // Enforce indentation via ESLint (2 spaces). This project intentionally avoids Prettier formatting.
      '@stylistic/indent': [
        'error',
        2,
        {
          SwitchCase: 1,
          VariableDeclarator: 1,
          outerIIFEBody: 1,
          MemberExpression: 1,
          FunctionDeclaration: { parameters: 1, body: 1 },
          FunctionExpression: { parameters: 1, body: 1 },
          CallExpression: { arguments: 1 },
          ArrayExpression: 1,
          ObjectExpression: 1,
          ImportDeclaration: 1,
          flatTernaryExpressions: false,
          offsetTernaryExpressions: true,
        },
      ],
      // Rely on the indent rule for JSX as well; remove deprecated jsx-indent rules
      'react/jsx-one-expression-per-line': 'off',
      'react/jsx-curly-newline': 'off',
      'no-nested-ternary': 'off',
      'import-x/extensions': [
        'error',
        'ignorePackages',
        {
          js: 'never',
          jsx: 'never',
          ts: 'never',
          tsx: 'never',
        },
      ],
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      'import-x/no-extraneous-dependencies': [
        'error',
        {
          devDependencies: [
            '**/*.test.{js,jsx,ts,tsx}',
            '**/*.spec.{js,jsx,ts,tsx}',
            '**/__tests__/**/*.{js,jsx,ts,tsx}',
            '**/playwright.config.{js,ts}',
            '**/jest.config.{js,ts}',
            '**/postcss.config.{js,ts}',
            '**/tailwind.config.{js,ts}',
            '**/next.config.{js,ts}',
            './eslint.config.mjs',
            './lint-staged.config.mjs',
            './commitlint.config.mjs',
          ],
        },
      ],
    },
  },
  {
    name: 'api-overrides',
    files: apiFiles,
    rules: {
      'import-x/prefer-default-export': 'off',
      'class-methods-use-this': 'off',
      'max-classes-per-file': ['error', 3],
      'import-x/no-extraneous-dependencies': [
        'error',
        {
          devDependencies: true,
        },
      ],
      'no-restricted-syntax': 'off',
    },
  },
  {
    name: 'api-cli-overrides',
    files: apiCliFiles,
    rules: {
      'no-console': 'off',
      'n/no-process-exit': 'off',
      camelcase: 'off',
    },
  },
  {
    name: 'globals-tests',
    files: testFiles,
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
    },
  },
  {
    name: 'typescript-project-service',
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parserOptions: {
        tsconfigRootDir,
        projectService: true,
      },
    },
  },
];
