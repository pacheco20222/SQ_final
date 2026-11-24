// Simple fixture: frozen so no test can change it.

const PLAN_NAMES = Object.freeze(['Plan Básico', 'Plan Plus']);

const validForm = Object.freeze({
  plan_name: 'Plan Básico',
  client_name: 'Ana López',
  client_phone: '9991234567',
  client_email: 'ana@example.com',
  message: '',
});

// start, end, kWh, billed MXN
const VALID_PERIOD_LINE = '2025-01-01,2025-02-28,350,420';

module.exports = { PLAN_NAMES, validForm, VALID_PERIOD_LINE };
