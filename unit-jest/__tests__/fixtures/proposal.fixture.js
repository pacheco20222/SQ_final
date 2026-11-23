// Simple fixture: static, frozen reference data shared by many tests.
// Object.freeze guarantees no test can mutate it and leak state into another test.

const PLAN_NAMES = Object.freeze(['Plan Básico', 'Plan Plus']);

const validForm = Object.freeze({
  plan_name: 'Plan Básico',
  client_name: 'Ana López',
  client_phone: '9991234567',
  client_email: 'ana@example.com',
  message: '',
});

// One CFE bimonthly period as the installer pastes it: start, end, kWh, billed MXN.
const VALID_PERIOD_LINE = '2025-01-01,2025-02-28,350,420';

module.exports = { PLAN_NAMES, validForm, VALID_PERIOD_LINE };
