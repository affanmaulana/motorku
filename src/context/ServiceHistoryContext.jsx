import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loadActiveVehicle, saveActiveVehicle, clearActiveVehicle, requestPersistentStorage } from '../utils/storageV2';
import motorModels from '../data/motorModels';

const ServiceHistoryContext = createContext(null);

export function ServiceHistoryProvider({ children }) {
  const [vehicle, setVehicle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize storage and load active vehicle on startup
  useEffect(() => {
    async function init() {
      await requestPersistentStorage();
      const loaded = await loadActiveVehicle();
      if (loaded) {
        // Hydrate model metadata if missing
        const model = motorModels.find(m => m.id === loaded.type);
        setVehicle({
          ...loaded,
          modelName: loaded.name || model?.name || 'Motor Saya',
          motorType: model?.type || 'matic',
          modelId: loaded.type
        });
      }
      setIsLoading(false);
    }
    init();
  }, []);

  // Setup / Initialize a new vehicle profile
  const setupVehicle = useCallback(async ({ type, km, name }) => {
    const model = motorModels.find(m => m.id === type);
    const modelName = name || model?.name || 'Motor Saya';
    const motorType = model?.type || 'matic';

    const newVehicle = {
      version: '2.0',
      id: 'active_vehicle',
      type,
      name: modelName,
      modelName,
      motorType,
      modelId: type,
      currentKm: Number(km) || 0,
      lastOdometerUpdate: new Date().toISOString(),
      healthStatus: {
        engine_oil: { lastReplacedKm: null, lastReplacedDate: null, intervalKm: 2000, status: 'unknown' },
        transmission_oil: { lastReplacedKm: null, lastReplacedDate: null, intervalKm: 8000, status: 'unknown' },
        coolant: { lastReplacedKm: null, lastReplacedDate: null, intervalKm: 12000, status: 'unknown' },
        general_service: { lastReplacedKm: null, lastReplacedDate: null, intervalKm: 4000, status: 'unknown' }
      },
      serviceLogs: []
    };

    setVehicle(newVehicle);
    await saveActiveVehicle(newVehicle);
    return newVehicle;
  }, []);

  // Record a new service log
  const addServiceLog = useCallback(async ({ taskId, taskName, category, km, date, notes = '', workshop = '' }) => {
    if (!vehicle) return;

    const recordedKm = Number(km) || vehicle.currentKm;
    const recordedDate = date || new Date().toISOString().split('T')[0];

    const newLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      taskId,
      taskName,
      category: category || 'fluids',
      km: recordedKm,
      date: recordedDate,
      notes: notes.trim(),
      workshop: workshop.trim(),
      createdAt: new Date().toISOString()
    };

    // Update vehicle state
    const updatedLogs = [newLog, ...(vehicle.serviceLogs || [])];
    const updatedKm = Math.max(vehicle.currentKm, recordedKm);

    // Update health status if the task maps to one of our 4 pillars
    const updatedHealthStatus = { ...vehicle.healthStatus };
    if (taskId && updatedHealthStatus[taskId]) {
      updatedHealthStatus[taskId] = {
        ...updatedHealthStatus[taskId],
        lastReplacedKm: recordedKm,
        lastReplacedDate: recordedDate,
        status: 'safe'
      };
    }

    const updatedVehicle = {
      ...vehicle,
      currentKm: updatedKm,
      healthStatus: updatedHealthStatus,
      serviceLogs: updatedLogs
    };

    setVehicle(updatedVehicle);
    await saveActiveVehicle(updatedVehicle);
    return newLog;
  }, [vehicle]);

  // Update existing service log
  const updateServiceLog = useCallback(async (logId, updatedData) => {
    if (!vehicle) return;

    const recordedKm = Number(updatedData.km) || 0;
    const recordedDate = updatedData.date || new Date().toISOString().split('T')[0];

    const updatedLogs = (vehicle.serviceLogs || []).map(log => {
      if (log.id === logId) {
        return {
          ...log,
          km: recordedKm,
          date: recordedDate,
          notes: (updatedData.notes || '').trim(),
          workshop: (updatedData.workshop || '').trim(),
          updatedAt: new Date().toISOString()
        };
      }
      return log;
    });

    // Recompute health status for each pillar based on latest remaining logs
    const updatedHealth = { ...vehicle.healthStatus };
    ['engine_oil', 'transmission_oil', 'coolant', 'general_service'].forEach(pillar => {
      const logsForPillar = updatedLogs
        .filter(l => l.taskId === pillar)
        .sort((a, b) => b.km - a.km);

      if (logsForPillar.length > 0) {
        updatedHealth[pillar] = {
          ...updatedHealth[pillar],
          lastReplacedKm: logsForPillar[0].km,
          lastReplacedDate: logsForPillar[0].date
        };
      } else {
        updatedHealth[pillar] = {
          ...updatedHealth[pillar],
          lastReplacedKm: null,
          lastReplacedDate: null,
          status: 'unknown'
        };
      }
    });

    const updatedVehicle = {
      ...vehicle,
      healthStatus: updatedHealth,
      serviceLogs: updatedLogs
    };

    setVehicle(updatedVehicle);
    await saveActiveVehicle(updatedVehicle);
  }, [vehicle]);

  // Update current odometer reading
  const updateOdometer = useCallback(async (newKm) => {
    if (!vehicle) return;
    const kmNum = Number(newKm) || 0;

    const updatedVehicle = {
      ...vehicle,
      currentKm: kmNum,
      lastOdometerUpdate: new Date().toISOString()
    };

    setVehicle(updatedVehicle);
    await saveActiveVehicle(updatedVehicle);
  }, [vehicle]);

  // Delete a specific service log & recompute latest log for health status
  const deleteServiceLog = useCallback(async (logId) => {
    if (!vehicle) return;

    const filteredLogs = (vehicle.serviceLogs || []).filter(l => l.id !== logId);
    
    // Recalculate health status for each pillar from remaining logs
    const updatedHealth = { ...vehicle.healthStatus };
    ['engine_oil', 'transmission_oil', 'coolant', 'general_service'].forEach(pillar => {
      const logsForPillar = filteredLogs
        .filter(l => l.taskId === pillar)
        .sort((a, b) => b.km - a.km);

      if (logsForPillar.length > 0) {
        updatedHealth[pillar] = {
          ...updatedHealth[pillar],
          lastReplacedKm: logsForPillar[0].km,
          lastReplacedDate: logsForPillar[0].date
        };
      } else {
        updatedHealth[pillar] = {
          ...updatedHealth[pillar],
          lastReplacedKm: null,
          lastReplacedDate: null,
          status: 'unknown'
        };
      }
    });

    const updatedVehicle = {
      ...vehicle,
      healthStatus: updatedHealth,
      serviceLogs: filteredLogs
    };

    setVehicle(updatedVehicle);
    await saveActiveVehicle(updatedVehicle);
  }, [vehicle]);

  // Update vehicle preferences (Custom Daily KM & Component KM Intervals)
  const updateVehicleSettings = useCallback(async ({ customDailyKm, intervals }) => {
    if (!vehicle) return;

    const updatedHealthStatus = { ...vehicle.healthStatus };

    if (intervals) {
      Object.keys(intervals).forEach(key => {
        if (updatedHealthStatus[key]) {
          updatedHealthStatus[key] = {
            ...updatedHealthStatus[key],
            intervalKm: Number(intervals[key]) || updatedHealthStatus[key].intervalKm
          };
        }
      });
    }

    const updatedVehicle = {
      ...vehicle,
      customDailyKm: customDailyKm ? Number(customDailyKm) : null,
      healthStatus: updatedHealthStatus
    };

    setVehicle(updatedVehicle);
    await saveActiveVehicle(updatedVehicle);
    return updatedVehicle;
  }, [vehicle]);

  // Clear / reset active vehicle
  const resetVehicle = useCallback(async () => {
    await clearActiveVehicle();
    setVehicle(null);
  }, []);

  const value = {
    vehicle,
    isLoading,
    setupVehicle,
    addServiceLog,
    updateServiceLog,
    updateOdometer,
    updateVehicleSettings,
    deleteServiceLog,
    resetVehicle
  };

  return (
    <ServiceHistoryContext.Provider value={value}>
      {children}
    </ServiceHistoryContext.Provider>
  );
}

export function useServiceHistory() {
  const context = useContext(ServiceHistoryContext);
  if (!context) {
    throw new Error('useServiceHistory must be used within a ServiceHistoryProvider');
  }
  return context;
}
