module.exports = {
  extends: ['./base.js'],
  env: {
    node: true,
    jest: true,
  },
  rules: {
    // NestJS 特定规则
    '@typescript-eslint/interface-name-prefix': 'off',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],

    // 装饰器相关
    'prefer-const': 'error',
    'no-var': 'error',

    // 类相关
    'class-methods-use-this': 'off',
    '@typescript-eslint/no-parameter-properties': 'off',

    // 依赖注入相关
    '@typescript-eslint/no-useless-constructor': 'off',

    // 异步相关
    '@typescript-eslint/require-await': 'off',
    '@typescript-eslint/no-floating-promises': 'error',

    // 错误处理
    '@typescript-eslint/no-throw-literal': 'error',

    // 测试相关
    'jest/no-disabled-tests': 'warn',
    'jest/no-focused-tests': 'error',
    'jest/no-identical-title': 'error',
    'jest/prefer-to-have-length': 'warn',
    'jest/valid-expect': 'error',
  },
  overrides: [
    {
      files: ['**/*.spec.ts', '**/*.test.ts'],
      env: {
        jest: true,
      },
      rules: {
        '@typescript-eslint/no-explicit-any': 'off',
        '@typescript-eslint/explicit-function-return-type': 'off',
      },
    },
  ],
};
