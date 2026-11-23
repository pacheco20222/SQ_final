// Regression - validateForm / mapServerErrors (risk R4: invalid input accepted).
// Limits mirror the backend serializer: name <= 120, phone 10..15 digits and <= 30 chars, message <= 1000.
const { validateForm, mapServerErrors } = require('../../src/validation');
const { publicStrings } = require('../../src/strings');
const { PLAN_NAMES } = require('../fixtures/proposal.fixture');
const { buildForm } = require('../fixtures/factories');

describe('Regression - validateForm', () => {
  let form;

  beforeEach(() => {
    // Arrange (shared): a fresh, unique valid form for every test
    form = buildForm();
  });

  describe('client_name', () => {
    test.each([
      [120, 'max', undefined],
      [121, 'max+1', publicStrings.errNameLong],
    ])('UT-RG-10 [BVA][Edge] name of %i chars (%s)', (length, _label, expectedError) => {
      // Arrange
      const values = { ...form, client_name: 'a'.repeat(length) };
      // Act
      const errors = validateForm(values, PLAN_NAMES);
      // Assert
      expect(errors.client_name).toBe(expectedError);
    });

    test('UT-RG-13 [EP][Negative] empty required fields report both errors', () => {
      // Arrange
      const values = { ...form, client_name: '   ', client_phone: '' };
      // Act
      const errors = validateForm(values, PLAN_NAMES);
      // Assert
      expect(errors).toEqual(expect.objectContaining({
        client_name: publicStrings.errNameRequired,
        client_phone: publicStrings.errPhoneRequired,
      }));
    });
  });

  describe('client_phone', () => {
    test.each([
      [9, 'min-1', publicStrings.errPhoneInvalid],
      [10, 'min', undefined],
      [15, 'max', undefined],
      [16, 'max+1', publicStrings.errPhoneInvalid],
    ])('UT-RG-11 [BVA][Edge] phone with %i digits (%s)', (digits, _label, expectedError) => {
      // Arrange
      const values = { ...form, client_phone: '9'.repeat(digits) };
      // Act
      const errors = validateForm(values, PLAN_NAMES);
      // Assert
      expect(errors.client_phone).toBe(expectedError);
    });

    test('UT-RG-12 [EP][Positive] accepts a formatted Mexican phone', () => {
      // Arrange: 12 digits plus allowed symbols + ( ) space -
      const values = { ...form, client_phone: '+52 (999) 123-4567' };
      // Act
      const errors = validateForm(values, PLAN_NAMES);
      // Assert
      expect(errors).not.toHaveProperty('client_phone');
    });
  });

  describe('client_email', () => {
    test.each([
      ['', 'empty (optional)', undefined],
      ['ana@', 'malformed', publicStrings.errEmailInvalid],
    ])('UT-RG-14 [EP][Positive] email "%s" is %s', (email, _label, expectedError) => {
      // Arrange
      const values = { ...form, client_email: email };
      // Act
      const errors = validateForm(values, PLAN_NAMES);
      // Assert
      expect(errors.client_email).toBe(expectedError);
    });
  });

  describe('message', () => {
    test.each([
      [1000, 'max', undefined],
      [1001, 'max+1', publicStrings.errMessageLong],
    ])('UT-RG-15 [BVA][Edge] message of %i chars (%s)', (length, _label, expectedError) => {
      // Arrange
      const values = { ...form, message: 'a'.repeat(length) };
      // Act
      const errors = validateForm(values, PLAN_NAMES);
      // Assert
      expect(errors.message).toBe(expectedError);
    });
  });

  describe('mapServerErrors', () => {
    test('UT-RG-16 [EP][Positive] maps backend field errors and ignores unknown keys', () => {
      // Arrange
      const serverErrors = { plan_name: ['x'], client_email: ['bad'], unknown: ['y'] };
      // Act
      const errors = mapServerErrors(serverErrors);
      // Assert
      expect(errors).toStrictEqual({
        plan_name: publicStrings.errPlan,
        client_email: publicStrings.errServerField,
      });
      expect(Object.keys(errors)).toEqual(expect.arrayContaining(['plan_name', 'client_email']));
      expect(Object.keys(errors)).not.toContain('unknown');
    });
  });
});
