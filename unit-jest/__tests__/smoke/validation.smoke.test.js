// Smoke - validateForm: a complete client request on the public proposal page must pass.
const { validateForm } = require('../../src/validation');
const { PLAN_NAMES, validForm } = require('../fixtures/proposal.fixture');

describe('Smoke - validateForm', () => {
  test('UT-SM-04 [EP][Positive] returns no errors for a complete valid form', () => {
    // Arrange: frozen simple fixture, the exact values from the plan
    const values = validForm;
    // Act
    const errors = validateForm(values, PLAN_NAMES);
    // Assert
    expect(errors).toEqual({});
    expect(Object.keys(errors)).toHaveLength(0);
  });
});
