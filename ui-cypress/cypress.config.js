const { execSync } = require('child_process');
const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://127.0.0.1:5175',
    // smoke runs before regression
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
        // clear the local 10/min login throttle in Redis between runs
        try {
          execSync('docker exec heliofi_redis redis-cli -n 1 FLUSHDB', { stdio: 'ignore' });
        } catch (_) {
          // skip if Docker is not available
        }
      });
      return config;
    },
  },
});
