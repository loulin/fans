const nextJest = require('next/jest');

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files
  dir: './',
});

// Add any custom config to be passed to Jest
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  testPathIgnorePatterns: [
    '<rootDir>/tests/e2e/', // Exclude E2E tests
    '<rootDir>/.next/',
    '<rootDir>/node_modules/',
  ],
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.{js,jsx,ts,tsx}',
    '<rootDir>/src/**/*.{test,spec}.{js,jsx,ts,tsx}',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/lib/hooks/useUser.ts',
    'src/lib/api/user.ts',
    'src/components/layout/Layout.tsx',
    'src/components/ui/Card.tsx',
    'src/components/ui/PageHeader.tsx',
    'src/components/ui/DataList.tsx',
    'src/app/403/page.tsx',
    'src/app/analytics/page.tsx',
    'src/app/discover/page.tsx',
    'src/app/favorites/page.tsx',
    'src/app/orders/page.tsx',
    'src/app/projects/page.tsx',
    'src/app/dashboard/page.tsx',
    'src/app/register/page.tsx',
    'src/app/profile/page.tsx',
    'src/app/api/session/user/route.ts',
    'src/app/api/session/register/route.ts',
    'src/app/api/session/refresh/route.ts',
    'src/app/api/roles/upgrade/route.ts',
    '!src/**/*.{spec,test}.{ts,tsx}',
    '!src/**/__tests__/**',
  ],
};

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
module.exports = createJestConfig(customJestConfig);
