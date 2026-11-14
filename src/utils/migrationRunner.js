/**
 * Motorku V2 — Centralized Migration Runner
 * Ensures dynamic schema versioning and seamless backwards compatibility.
 */

export const CURRENT_SCHEMA_VERSION = '2.0';

/**
 * Validates and transforms any saved raw data to match the target schema.
 * Prevents undefined/NaN runtime errors if schema changes in future versions.
 * 
 * @param {object|null} rawData - Data retrieved from storage or migration
 * @returns {object|null} - Sanitized data matching the current schema version
 */
export function runMigrations(rawData) {
  if (!rawData) return null;

  let data = { ...rawData };

  // Phase 1: Migrate from legacy V1 format (motorkuData without version)
  if (!data.version) {
    data = {
      version: CURRENT_SCHEMA_VERSION,
      id: 'active_vehicle',
      type: data.type || 'beat-esp',
      name: data.modelName || 'Motor Saya',
      currentKm: Number(data.km) || 0,
      lastOdometerUpdate: new Date().toISOString(),
      healthStatus: {
        engine_oil: {
          lastReplacedKm: null,
          lastReplacedDate: null,
          intervalKm: 2000,
          status: 'unknown'
        },
        transmission_oil: {
          lastReplacedKm: null,
          lastReplacedDate: null,
          intervalKm: 8000,
          status: 'unknown'
        },
        coolant: {
          lastReplacedKm: null,
          lastReplacedDate: null,
          intervalKm: 12000,
          status: 'unknown'
        },
        general_service: {
          lastReplacedKm: null,
          lastReplacedDate: null,
          intervalKm: 4000,
          status: 'unknown'
        }
      },
      serviceLogs: []
    };
  }

  // Future version migrations (e.g. V2.0 -> V2.1)
  // if (data.version === '2.0') { ... data.version = '2.1'; }

  // Guarantee all essential properties exist
  data.healthStatus = data.healthStatus || {};
  ['engine_oil', 'transmission_oil', 'coolant', 'general_service'].forEach(key => {
    if (!data.healthStatus[key]) {
      data.healthStatus[key] = {
        lastReplacedKm: null,
        lastReplacedDate: null,
        intervalKm: key === 'engine_oil' ? 2000 : key === 'transmission_oil' ? 8000 : key === 'coolant' ? 12000 : 4000,
        status: 'unknown'
      };
    }
  });

  data.serviceLogs = Array.isArray(data.serviceLogs) ? data.serviceLogs : [];
  data.currentKm = Number(data.currentKm) || 0;

  return data;
}
