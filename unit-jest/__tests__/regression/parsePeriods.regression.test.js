// Regression - parsePeriods (risk R3: wrong bill periods -> wrong consumption, sizing and quote).
const { parsePeriods, normalizeDecimal } = require('../../src/parsePeriods');
const { VALID_PERIOD_LINE } = require('../fixtures/proposal.fixture');
const { buildPeriodLine } = require('../fixtures/factories');

describe('Regression - parsePeriods', () => {
  let twelveLines;
  let thirteenLines;

  beforeAll(() => {
    // Arrange (shared, built once): CFE bills hold at most 12 periods, so 12 and 13 are the boundaries
    const lines = Array.from({ length: 13 }, () => buildPeriodLine());
    twelveLines = lines.slice(0, 12).join('\n');
    thirteenLines = lines.join('\n');
  });

  describe('parsePeriods', () => {
    test('UT-RG-01 [BVA][Edge] parses 12 periods (max allowed)', () => {
      // Act
      const result = parsePeriods(twelveLines);
      // Assert
      expect(result.rows).toHaveLength(12);
      expect(result.errors).toEqual([]);
    });

    test('UT-RG-02 [BVA][Negative] rejects 13 periods as too many', () => {
      // Act
      const result = parsePeriods(thirteenLines);
      // Assert
      expect(result).toStrictEqual({ rows: [], errors: [{ row: 13, code: 'tooMany' }] });
    });

    test('UT-RG-03 [EP][Negative] rejects an impossible calendar date', () => {
      // Arrange
      const input = '31/02/2025,28/03/2025,350,420';
      // Act
      const result = parsePeriods(input);
      // Assert
      expect(result.rows).toHaveLength(0);
      expect(result.errors).toContainEqual({ row: 1, code: 'startDate' });
    });

    test.each([
      ['29/02/2024', 'leap year', '2024-02-29', []],
      ['29/02/2025', 'non-leap year', undefined, [{ row: 1, code: 'startDate' }]],
    ])('UT-RG-04 [BVA][Edge] start %s (%s)', (start, _label, expectedDate, expectedErrors) => {
      // Arrange
      const input = buildPeriodLine({ start, end: '28/03/2025' });
      // Act
      const result = parsePeriods(input);
      // Assert
      expect(result.rows[0]?.start_date).toBe(expectedDate);
      expect(result.errors).toEqual(expectedErrors);
    });

    // Decision table: the checks run in order start -> end -> kWh -> billed; the first failing one is reported.
    test.each([
      ['bad start', 'bad,2025-02-28,350,420', 'startDate'],
      ['bad end', '2025-01-01,bad,350,420', 'endDate'],
      ['bad kWh', '2025-01-01,2025-02-28,abc,420', 'kwh'],
      ['missing billed', '2025-01-01,2025-02-28,350', 'billed'],
    ])('UT-RG-05 [Decision Table][Negative] rule "%s" reports %#', (_rule, input, expectedCode) => {
      // Act
      const { errors } = parsePeriods(input);
      // Assert
      expect(errors).toEqual([expect.objectContaining({ row: 1, code: expectedCode })]);
    });

    test('UT-RG-06 [EP][Positive] parses a tab-separated row pasted from Excel', () => {
      // Arrange
      const input = '2025-01-01\t2025-02-28\t350\t$ 420.50';
      // Act
      const [row] = parsePeriods(input).rows;
      // Assert
      expect(row).toEqual({ start_date: '2025-01-01', end_date: '2025-02-28', kwh: '350', billed_mxn: '420.50' });
    });

    test('UT-RG-07 [Error Guessing][Edge] ignores blank lines and Windows CRLF', () => {
      // Arrange
      const input = `${VALID_PERIOD_LINE}\r\n\r\n${VALID_PERIOD_LINE}\r\n`;
      // Act
      const result = parsePeriods(input);
      // Assert
      expect(result.rows).toHaveLength(2);
      expect(result.errors).toHaveLength(0);
    });

    test('UT-RG-09 [EP][Positive] keeps the comma inside a quoted CSV cell', () => {
      // Arrange
      const input = '2025-01-01,2025-02-28,"1,234.5",980';
      // Act
      const [row] = parsePeriods(input).rows;
      // Assert
      expect(row.kwh).toBe('1234.5');
      expect(row).toEqual(expect.objectContaining({ billed_mxn: '980' }));
    });
  });

  describe('normalizeDecimal', () => {
    test('UT-RG-08 [EP][Negative] rejects the European decimal format', () => {
      // Act
      const result = normalizeDecimal('1.234,56');
      // Assert
      expect(result).toBeNull();
    });
  });
});
