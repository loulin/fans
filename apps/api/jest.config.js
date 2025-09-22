const config = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: [
    'common/guards/**/*.{ts,tsx}',
    'common/decorators/roles.decorator.ts',
    'modules/auth/**/*.{ts,tsx}',
    'modules/users/**/*.{ts,tsx}',
    'modules/roles/**/*.{ts,tsx}',
    'modules/projects/**/*.{ts,tsx}',
    'modules/orders/**/*.{ts,tsx}',
    'modules/payments/**/*.{ts,tsx}',
    '!**/*.{spec,test}.{ts,tsx}',
    '!modules/**/*.module.ts',
    '!modules/**/dto/**/*',
    '!modules/auth/strategies/**/*',
    '!modules/auth/guards/**/*',
    '!**/__tests__/**',
  ],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
};

module.exports = config;
