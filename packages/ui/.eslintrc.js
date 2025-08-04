module.exports = {
  extends: ['../../tools/eslint-config/react-library.js'],
  parserOptions: {
    project: './tsconfig.json',
    tsconfigRootDir: __dirname,
  },
}