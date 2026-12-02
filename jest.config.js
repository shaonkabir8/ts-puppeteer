/**
 * Jest configuration for the TypeScript + Puppeteer test suite.
 * @link https://jestjs.io/docs/configuration
 * @type {import('jest').Config}
 */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  clearMocks: true,
  coverageDirectory: 'coverage',
  testMatch: [
    // Original TypeScript tests for the existing generator
    '<rootDir>/src/tests/**/*.test.ts',
    // Plain-JS CLI unit + integration tests added in Phase 1
    '<rootDir>/tests/**/*.test.js',
  ],
  // Skip browser-launch tests on platforms where Chrome has no prebuilt binary
  // (e.g. Android/arm64 via Termux). Set SKIP_BROWSER_TESTS=true to activate.
  // Desktop CI: leave unset so index.test.ts runs normally.
  testPathIgnorePatterns: [
    '/node_modules/',
    ...(process.env.SKIP_BROWSER_TESTS === 'true'
      ? ['<rootDir>/src/tests/index.test.ts']
      : []),
  ],
  // Puppeteer 23+ ships ESM-only entry points; babel-jest converts them and
  // their ESM-only dependencies (puppeteer-core) to CommonJS so Jest can load them.
  transform: {
    '^.+\\.tsx?$': 'ts-jest',
    'node_modules/(puppeteer|puppeteer-core|@puppeteer/browsers)/': [
      'babel-jest',
      { plugins: ['@babel/plugin-transform-modules-commonjs'] },
    ],
  },
  transformIgnorePatterns: ['/node_modules/(?!puppeteer|puppeteer-core|@puppeteer/browsers/)'],
};
