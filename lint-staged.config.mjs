const config = {
  // TypeScript 和 JavaScript 文件
  '*.{ts,tsx,js,jsx}': [
    'eslint --fix',
    'prettier --write',
    () => 'tsc --noEmit', // 类型检查
  ],

  // JSON, Markdown, YAML 文件
  '*.{json,md,mdx,yml,yaml}': ['prettier --write'],

  // CSS 文件
  '*.{css,scss,sass}': ['prettier --write'],

  // 包管理文件
  'package.json': ['prettier --write'],

  // 配置文件
  '.{prettierrc,eslintrc}*': ['prettier --write'],
};

export default config;
