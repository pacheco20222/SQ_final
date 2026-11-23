// Jest config. Coverage is measured only on the modules under test (src/),
// and the exit criterion (>= 70% statements) is enforced by the tool itself.
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  moduleFileExtensions: ['js', 'ts'],
  // strings.ts is UI message text, not logic under test, so it is left out of coverage.
  collectCoverageFrom: ['src/**/*.ts', '!src/strings.ts'],
  coverageReporters: ['text', 'text-summary', 'lcov'],
  coverageThreshold: { global: { statements: 70, branches: 70 } },
};
