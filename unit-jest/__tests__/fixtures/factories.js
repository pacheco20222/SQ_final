// Factories: valid defaults + overrides, counter keeps each object unique.
const { validForm } = require('./proposal.fixture');

let formCount = 0;
const buildForm = (overrides = {}) => {
  formCount += 1;
  return { ...validForm, client_email: `cliente${formCount}@example.com`, ...overrides };
};

let periodCount = 0;
const buildPeriodLine = (overrides = {}) => {
  periodCount += 1;
  const period = { start: '2025-01-01', end: '2025-02-28', kwh: String(300 + periodCount), billed: '420', ...overrides };
  return [period.start, period.end, period.kwh, period.billed].join(',');
};

// Same shape as an axios error, only the fields the module reads.
const buildHttpError = (status, data) => ({ response: { status, data } });

module.exports = { buildForm, buildPeriodLine, buildHttpError };
