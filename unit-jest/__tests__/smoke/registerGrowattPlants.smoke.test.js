// Smoke - registerGrowattPlants: registering a Growatt fleet must create every plant.
// createAsset (the HTTP call) is injected as a jest.fn() so the test is fast, isolated and deterministic.
const { registerGrowattPlants, hasPendingLocationOrCapacity } = require('../../src/registerGrowattPlants');

describe('Smoke - registerGrowattPlants', () => {
  let createAsset;
  const t = (key) => key; // translator stub: returns the i18n key itself

  beforeEach(() => {
    // Arrange (shared): fresh mock per test, so call counts never leak between tests
    createAsset = jest.fn((payload) => Promise.resolve({ id: payload.growatt_plant_id }));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('registerGrowattPlants', () => {
    test('UT-SM-05 [EP][Positive] creates every plant when the API succeeds', async () => {
      // Arrange
      const options = { credentialId: 'cred-1', plantIds: ['P1', 'P2'], createAsset, t };
      // Act
      const result = await registerGrowattPlants(options);
      // Assert
      expect(result.created).toHaveLength(2);
      expect(result.failed).toEqual([]);
      expect(createAsset).toHaveBeenCalledTimes(2);
      expect(createAsset).toHaveBeenNthCalledWith(1, expect.objectContaining({
        inverter_brand: 'GROWATT',
        growatt_plant_id: 'P1',
        inverter_serial: 'GROWATT-P1',
      }));
    });
  });

  describe('hasPendingLocationOrCapacity', () => {
    test('UT-SM-06 [EP][Positive] is false for a plant with location and capacity', () => {
      // Arrange
      const plant = { latitude: 20.9, longitude: -89.6, installed_capacity_kw: 5 };
      // Act
      const pending = hasPendingLocationOrCapacity(plant);
      // Assert
      expect(pending).toBe(false);
      expect(pending).toBeFalsy();
    });
  });
});
