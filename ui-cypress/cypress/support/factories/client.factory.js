/**
 * Factory: buildClient (Dynamic Fixture — Factory Pattern)
 *
 * Course Pattern (Section 7):
 *   A factory answers "give me a client entity", returns a plain JavaScript object
 *   with sensible defaults + caller overrides + a monotonically increasing counter
 *   for uniqueness, and NEVER invokes Cypress (`cy`) commands directly.
 */
let clientCounter = 0;

export const buildClient = (overrides = {}) => {
  clientCounter += 1;
  const uniqueStamp = `${Date.now().toString().slice(-5)}-${clientCounter}`;
  const defaults = {
    name: `Cliente Solar QA ${uniqueStamp}`,
    email: `solar.qa.${uniqueStamp}@example.com`,
    phone: `+52999100${String(clientCounter).padStart(4, '0')}`,
    notes: `Registro automatizado de prueba #${clientCounter} (Mérida, Yucatán)`,
    createAccess: false,
  };
  return { ...defaults, ...overrides };
};
