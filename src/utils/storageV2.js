/**
 * Motorku V2 — Storage Layer (IndexedDB via idb-keyval)
 * 100% Client-side, Zero-cost, Privacy-focused, and Eviction-resistant.
 */
import { get, set, del } from 'idb-keyval';
import { runMigrations } from './migrationRunner';

const ACTIVE_VEHICLE_KEY = 'motorku_v2_active_vehicle';

/**
 * Requests persistent storage from the browser to prevent eviction by Safari ITP / Android cleaners.
 */
export async function requestPersistentStorage() {
  if (navigator.storage && navigator.storage.persist) {
    try {
      const isPersisted = await navigator.storage.persist();
      return isPersisted;
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Loads the active vehicle from IndexedDB (or migrates legacy localStorage V1 data).
 */
export async function loadActiveVehicle() {
  try {
    // 1. Try to load from IndexedDB
    const raw = await get(ACTIVE_VEHICLE_KEY);
    if (raw) {
      return runMigrations(raw);
    }

    // 2. Fallback check: Did user previously have V1 data in localStorage?
    const oldV1 = localStorage.getItem('motorkuData');
    if (oldV1) {
      try {
        const parsedV1 = JSON.parse(oldV1);
        const migrated = runMigrations(parsedV1);
        if (migrated) {
          await saveActiveVehicle(migrated);
          return migrated;
        }
      } catch {
        // Ignore JSON parse error
      }
    }

    return null;
  } catch (error) {
    console.warn('Failed to load from IndexedDB, trying localStorage fallback:', error);
    const localFallback = localStorage.getItem(ACTIVE_VEHICLE_KEY);
    if (localFallback) {
      try {
        return runMigrations(JSON.parse(localFallback));
      } catch {
        return null;
      }
    }
    return null;
  }
}

/**
 * Saves the active vehicle to IndexedDB and syncs to localStorage as backup.
 */
export async function saveActiveVehicle(vehicleData) {
  if (!vehicleData) return;

  const sanitized = runMigrations(vehicleData);

  try {
    await set(ACTIVE_VEHICLE_KEY, sanitized);
  } catch (err) {
    console.warn('Error saving to IndexedDB:', err);
  }

  // Backup sync to localStorage
  try {
    localStorage.setItem(ACTIVE_VEHICLE_KEY, JSON.stringify(sanitized));
  } catch {
    // Storage might be full
  }

  return sanitized;
}

/**
 * Clears the active vehicle from both IndexedDB and localStorage.
 */
export async function clearActiveVehicle() {
  try {
    await del(ACTIVE_VEHICLE_KEY);
  } catch (err) {
    console.warn('Error deleting from IndexedDB:', err);
  }
  localStorage.removeItem(ACTIVE_VEHICLE_KEY);
}
