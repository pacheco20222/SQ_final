// The 70% threshold makes Jest fail the run if coverage drops (our exit criterion).
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  moduleFileExtensions: ['js', 'ts'],
  // strings.ts is only UI text
  collectCoverageFrom: ['src/**/*.ts', '!src/strings.ts'],
  coverageReporters: ['text', 'text-summary', 'lcov'],
  coverageThreshold: { global: { statements: 70, branches: 70 } },
};
