// Regression - registerGrowattPlants (risk R5: rate limit loses plants during registration).
// State machine per plant: creating -> (429) waiting_rate_limit -> creating -> created | failed.
// createAsset and sleepFn are injected mocks: no real HTTP and no real 60 s wait.
const { registerGrowattPlants, hasPendingLocationOrCapacity } = require('../../src/registerGrowattPlants');
const { buildHttpError } = require('../fixtures/factories');

describe('Regression - registerGrowattPlants', () => {
  let createAsset;
  let sleepFn;
  let onProgress;
  const t = jest.fn((key) => `t:${key}`);

  beforeEach(() => {
    // Arrange (shared): fresh mocks so call history never leaks between tests
    createAsset = jest.fn();
    sleepFn = jest.fn().mockResolvedValue(undefined);
    onProgress = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const run = (plantIds) => registerGrowattPlants({
    credentialId: 'cred-1', plantIds, createAsset, t, delayMs: 10, sleepFn, onProgress,
  });

  describe('registerGrowattPlants', () => {
    test('UT-RG-17 [State Transition][Positive] 429 once: waits, retries and succeeds', async () => {
      // Arrange
      createAsset
        .mockRejectedValueOnce(buildHttpError(429))
        .mockResolvedValueOnce({ id: 'asset-P1' });
      // Act
      const result = await run(['P1']);
      // Assert
      expect(result).toEqual({ created: [{ id: 'asset-P1' }], failed: [] });
      expect(sleepFn).toHaveBeenCalledTimes(1);
      expect(sleepFn).toHaveBeenCalledWith(10);
      const phases = onProgress.mock.calls.map(([progress]) => progress.phase);
      expect(phases).toEqual(['creating', 'waiting_rate_limit', 'creating', 'creating']);
    });

    test('UT-RG-18 [State Transition][Negative] 429 twice: plant fails after one retry', async () => {
      // Arrange
      createAsset.mockRejectedValue(buildHttpError(429));
      // Act
      const result = await run(['P1']);
      // Assert
      expect(result.failed).toEqual([{ plantId: 'P1', message: 't:assets.growatt_rate_limit' }]);
      expect(sleepFn).toHaveBeenCalledTimes(1);
      expect(createAsset).toHaveBeenCalledTimes(2);
    });

    test('UT-RG-19 [Error Guessing][Negative] non-429 error is recorded and the batch continues', async () => {
      // Arrange
      createAsset
        .mockRejectedValueOnce(buildHttpError(400, { detail: 'Plant already registered' }))
        .mockResolvedValueOnce({ id: 'asset-P2' });
      // Act + Assert: the promise resolves (never rejects) even when a plant fails
      await expect(run(['P1', 'P2'])).resolves.toEqual({
        created: [{ id: 'asset-P2' }],
        failed: [{ plantId: 'P1', message: 'Plant already registered' }],
      });
      expect(sleepFn).not.toHaveBeenCalled();
    });
  });

  describe('hasPendingLocationOrCapacity', () => {
    // Decision table: pending when (lat = 0 AND lon = 0) OR capacity = 0
    test.each([
      [0, 0, 5, true],
      [0, -89.6, 5, false],
      [20.9, -89.6, 0, true],
    ])('UT-RG-20 [Decision Table][Edge] lat %p lon %p kW %p -> %p', (latitude, longitude, kw, expected) => {
      // Act
      const pending = hasPendingLocationOrCapacity({ latitude, longitude, installed_capacity_kw: kw });
      // Assert
      expect(pending).toBe(expected);
    });
  });
});
