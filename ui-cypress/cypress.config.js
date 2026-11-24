const { execSync } = require('child_process');
const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://127.0.0.1:5175',
    // Enforce Testing Pyramid gate order: Smoke specs execute before Regression specs
    specPattern: [
      'cypress/e2e/smoke/**/*.cy.js',
      'cypress/e2e/regression/**/*.cy.js',
    ],
    supportFile: 'cypress/support/e2e.js',
    fixturesFolder: 'cypress/fixtures',
    viewportWidth: 1280,
    viewportHeight: 720,
    defaultCommandTimeout: 8000,
    requestTimeout: 10000,
    video: false,
    screenshotOnRunFailure: true,
    setupNodeEvents(on, config) {
      on('before:run', () => {
        // Best-effort reset of local DRF Redis 10/min auth rate-limit window before back-to-back CLI runs
        try {
          execSync('docker exec heliofi_redis redis-cli -n 1 FLUSHDB', { stdio: 'ignore' });
        } catch (_) {
          // No-op if Docker CLI is unavailable
        }
      });
      return config;
    },
  },
});
