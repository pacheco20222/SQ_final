// Smoke - parsePeriods: the critical happy path of CFE bill intake must work before regression runs.
const { parsePeriods, normalizeDecimal } = require('../../src/parsePeriods');
const { VALID_PERIOD_LINE } = require('../fixtures/proposal.fixture');

describe('Smoke - parsePeriods', () => {
  describe('parsePeriods', () => {
    test('UT-SM-01 [EP][Positive] accepts one valid ISO CSV row', () => {
      // Arrange
      const input = '2025-01-01,2025-02-28,350,420.50';
      // Act
      const result = parsePeriods(input);
      // Assert
      expect(result).toStrictEqual({
        rows: [{ start_date: '2025-01-01', end_date: '2025-02-28', kwh: '350', billed_mxn: '420.50' }],
        errors: [],
      });
    });

    test('UT-SM-02 [EP][Positive] converts DD/MM/YYYY dates to ISO', () => {
      // Arrange
      const input = '01/01/2025,28/02/2025,350,420';
      // Act
      const [row] = parsePeriods(input).rows;
      // Assert
      expect(row.start_date).toBe('2025-01-01');
      expect(row.end_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(row).not.toEqual(parsePeriods(VALID_PERIOD_LINE.replace('420', '999')).rows[0]);
    });
  });

  describe('normalizeDecimal', () => {
    test('UT-SM-03 [EP][Positive] strips the MXN prefix and thousands commas', () => {
      // Arrange
      const billed = 'MXN 1,234.50';
      // Act
      const result = normalizeDecimal(billed);
      // Assert
      expect(result).toBe('1234.50');
      expect(parseFloat(result)).toBeCloseTo(1234.5);
    });
  });
});
