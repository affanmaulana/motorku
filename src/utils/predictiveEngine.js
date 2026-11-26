/**
 * Motorku V2 — Predictive Engine & Service Bundling
 * Calculates daily odometer rate (avgDailyKm), projects due dates on the calendar,
 * and identifies opportunistic bundling of maintenance tasks.
 */

import { calculateDualMetricWear } from './wearEngine';

/**
 * Calculates average daily KM from odometer updates and service logs.
 * Falls back to Indonesia's urban motorbike average (~25 KM/day) if history is sparse.
 *
 * @param {object} vehicle - Active vehicle data from IndexedDB
 * @returns {number} - Average KM per day
 */
export function estimateDailyOdometerRate(vehicle) {
  if (!vehicle) return 25;

  // Jika user menyetel manual laju harian
  if (vehicle.customDailyKm && Number(vehicle.customDailyKm) > 0) {
    return Number(vehicle.customDailyKm);
  }

  const logs = vehicle.serviceLogs || [];
  if (logs.length >= 2) {
    const sorted = [...logs].sort((a, b) => new Date(a.date) - new Date(b.date));
    const first = sorted[0];
    const last = sorted[sorted.length - 1];

    const firstTime = new Date(first.date).getTime();
    const lastTime = new Date(last.date).getTime();
    const daysDiff = Math.max(1, Math.round((lastTime - firstTime) / (1000 * 60 * 60 * 24)));
    const kmDiff = Math.max(0, Number(last.km) - Number(first.km));

    if (daysDiff >= 7 && kmDiff > 0) {
      const calculatedRate = Math.round(kmDiff / daysDiff);
      // Realistic clamp: between 5 km/day (infrequent) to 120 km/day (heavy courier)
      return Math.min(120, Math.max(5, calculatedRate));
    }
  }

  // Fallback estimation
  return 25; // 25 KM/day default
}

/**
 * Projects the upcoming maintenance calendar dates for all 4 pillars.
 *
 * @param {object} vehicle - Active vehicle data
 * @returns {Array<object>} - Sorted list of projected tasks
 */
export function projectServiceTimeline(vehicle) {
  if (!vehicle) return [];

  const currentKm = vehicle.currentKm || 0;
  const avgDailyKm = estimateDailyOdometerRate(vehicle);
  const healthStatus = vehicle.healthStatus || {};
  const vehicleInfo = {
    type: vehicle.motorType || 'matic',
    modelId: vehicle.modelId || vehicle.type || ''
  };

  const pillars = [
    { key: 'engine_oil', name: 'Ganti Oli Mesin', iconKey: 'oil' },
    { key: 'transmission_oil', name: 'Ganti Oli Gardan', iconKey: 'gear' },
    { key: 'general_service', name: 'Servis Rutin & CVT/Rantai', iconKey: 'wrench' },
    { key: 'coolant', name: 'Kuras Air Radiator', iconKey: 'coolant' }
  ];

  const projections = [];

  pillars.forEach(pillar => {
    const wear = calculateDualMetricWear(pillar.key, currentKm, healthStatus[pillar.key], vehicleInfo);

    if (wear.status === 'not_applicable') return;

    let daysRemaining = 0;

    if (wear.status === 'unknown') {
      // If never recorded, prompt to check immediately
      daysRemaining = 0;
    } else if (wear.isTimeDominant && wear.remainingDays !== null) {
      daysRemaining = wear.remainingDays;
    } else {
      // Projected from daily rate
      daysRemaining = Math.max(0, Math.round(wear.remainingKm / avgDailyKm));
    }

    const projectedDate = new Date();
    projectedDate.setDate(projectedDate.getDate() + daysRemaining);

    projections.push({
      key: pillar.key,
      name: pillar.name,
      iconKey: pillar.iconKey,
      wear,
      daysRemaining,
      projectedDate: projectedDate.toISOString().split('T')[0],
      isOverdue: wear.status === 'overdue' || daysRemaining <= 0
    });
  });

  // Sort: Overdue first, then soonest days remaining
  return projections.sort((a, b) => a.daysRemaining - b.daysRemaining);
}

/**
 * Evaluates whether multiple service tasks should be bundled together.
 * For example: if engine oil is due and CVT / transmission oil is within 500 KM (or 14 days),
 * suggest bundling to save labor/trips to the workshop.
 *
 * @param {object} vehicle - Active vehicle data
 * @returns {object|null} - Bundling recommendation
 */
export function evaluateSmartBundling(vehicle) {
  if (!vehicle) return null;

  const projections = projectServiceTimeline(vehicle);
  const urgentTasks = projections.filter(p => p.wear.status === 'overdue' || p.wear.percentUsed >= 80);
  const nearTasks = projections.filter(p => p.wear.percentUsed >= 60 && p.wear.percentUsed < 80);

  if (urgentTasks.length >= 1 && nearTasks.length >= 1) {
    const primary = urgentTasks[0];
    const secondary = nearTasks[0];

    return {
      title: 'Saran Bundling Servis Hemat Waktu',
      headline: `Sekalian kerjakan ${secondary.name}!`,
      description: `${primary.name} sudah mendekati/lewat jadwal, dan ${secondary.name} tersisa ${secondary.wear.remainingKm.toLocaleString('id-ID')} KM lagi. Kerjakan sekaligus agar hemat ongkos bongkar dan waktu ke bengkel.`,
      primaryTask: primary,
      secondaryTask: secondary
    };
  }

  // If 2 or more are already urgent
  if (urgentTasks.length >= 2) {
    const taskNames = urgentTasks.map(t => t.name).join(' & ');
    return {
      title: 'Servis Bersamaan Direkomendasikan',
      headline: `${taskNames} Waktunya Dikerjakan`,
      description: `Kedua komponen di atas sudah berada di batas jadwal. Bawa motormu ke bengkel untuk pengerjaan sekaligus.`,
      primaryTask: urgentTasks[0],
      secondaryTask: urgentTasks[1]
    };
  }

  return null;
}
