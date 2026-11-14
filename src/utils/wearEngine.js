/**
 * Motorku V2 — Dual-Metric Wear Engine
 * Evaluates component wear using both distance (KM) and oxidation/elapsed time (Days/Months).
 * Formula: wearPercent = max(wearByKm, wearByTime)
 */

// Default standard intervals based on manufacturer guidelines for tropical stop-and-go climates
export const DEFAULT_PILLAR_INTERVALS = {
  engine_oil: {
    km: 2000,
    days: 60, // 2 bulan
    label: 'Oli Mesin'
  },
  transmission_oil: {
    km: 8000,
    days: 240, // 8 bulan
    label: 'Oli Gardan'
  },
  coolant: {
    km: 12000,
    days: 365, // 1 tahun
    label: 'Air Radiator (Coolant)'
  },
  general_service: {
    km: 4000,
    days: 120, // 4 bulan
    label: 'Servis Rutin Berkala'
  }
};

/**
 * Calculates dual-metric wear for a specific component.
 *
 * @param {string} componentKey - 'engine_oil' | 'transmission_oil' | 'coolant' | 'general_service'
 * @param {number} currentKm - Current vehicle odometer
 * @param {object} healthData - { lastReplacedKm, lastReplacedDate, intervalKm, intervalDays }
 * @param {object} vehicleInfo - { type, modelId }
 * @returns {object} - Wear evaluation result
 */
export function calculateDualMetricWear(componentKey, currentKm, healthData, vehicleInfo = {}) {
  const motorType = vehicleInfo.type || 'matic';
  const modelId = vehicleInfo.modelId || '';

  // 1. Not applicable checks
  if (componentKey === 'transmission_oil' && motorType === 'manual') {
    return {
      status: 'not_applicable',
      percentUsed: 0,
      remainingKm: 0,
      remainingDays: null,
      primaryReason: 'not_applicable',
      textBadge: 'Tidak Berlaku (Manual)',
      colorVariant: 'muted'
    };
  }

  // Radiator fluid only applicable for liquid-cooled engines
  const LIQUID_COOLED_MODELS = [
    'honda-vario-125', 'honda-vario-160', 'honda-pcx-160', 'honda-adv-160',
    'yamaha-nmax-155', 'yamaha-aerox-155', 'yamaha-lexi-125', 'yamaha-vixion',
    'yamaha-r15', 'suzuki-satria-f150'
  ];
  if (componentKey === 'coolant' && !LIQUID_COOLED_MODELS.includes((modelId || '').toLowerCase())) {
    return {
      status: 'not_applicable',
      percentUsed: 0,
      remainingKm: 0,
      remainingDays: null,
      primaryReason: 'not_applicable',
      textBadge: 'Pendingin Udara',
      colorVariant: 'muted'
    };
  }

  // 2. Check if never recorded
  const lastKm = healthData?.lastReplacedKm;
  const lastDate = healthData?.lastReplacedDate;
  const defaultIntervals = DEFAULT_PILLAR_INTERVALS[componentKey] || { km: 2000, days: 60 };

  const targetKmInterval = Number(healthData?.intervalKm) || defaultIntervals.km;
  const targetDaysInterval = Number(healthData?.intervalDays) || defaultIntervals.days;

  if (lastKm === null || lastKm === undefined || isNaN(lastKm)) {
    return {
      status: 'unknown',
      percentUsed: 0,
      remainingKm: targetKmInterval,
      remainingDays: targetDaysInterval,
      primaryReason: 'never_recorded',
      textBadge: 'Belum Dicatat',
      colorVariant: 'muted'
    };
  }

  // 3. Distance metric (KM)
  const current = Number(currentKm) || 0;
  const last = Number(lastKm) || 0;
  const distanceTravelled = Math.max(0, current - last);
  const remainingKm = targetKmInterval - distanceTravelled;
  const wearKmPercent = Math.min(100, Math.round((distanceTravelled / targetKmInterval) * 100));

  // 4. Time metric (Days)
  let daysElapsed = 0;
  let remainingDays = targetDaysInterval;
  let wearTimePercent = 0;

  if (lastDate) {
    try {
      const past = new Date(lastDate).getTime();
      const now = Date.now();
      daysElapsed = Math.max(0, Math.floor((now - past) / (1000 * 60 * 60 * 24)));
      remainingDays = targetDaysInterval - daysElapsed;
      wearTimePercent = Math.min(100, Math.round((daysElapsed / targetDaysInterval) * 100));
    } catch {
      daysElapsed = 0;
      wearTimePercent = 0;
    }
  }

  // 5. Dual-Metric Dominant Factor
  const dominantWearPercent = Math.max(wearKmPercent, wearTimePercent);
  const isTimeDominant = wearTimePercent > wearKmPercent;

  let status = 'safe';
  let textBadge = 'Aman';
  let colorVariant = 'mint';

  if (remainingKm <= 0 || (lastDate && remainingDays <= 0)) {
    status = 'overdue';
    colorVariant = 'coral';
    if (isTimeDominant && remainingDays <= 0) {
      const overdueMonths = Math.max(1, Math.round(Math.abs(remainingDays) / 30));
      textBadge = `Lewat ${overdueMonths} Bulan`;
    } else {
      textBadge = `Lewat ${Math.abs(remainingKm).toLocaleString('id-ID')} KM`;
    }
  } else if (dominantWearPercent >= 80) {
    status = 'warning';
    colorVariant = 'peach';
    if (isTimeDominant) {
      textBadge = `Sisa ${remainingDays} Hari Lagi`;
    } else {
      textBadge = `Sisa ${remainingKm.toLocaleString('id-ID')} KM Lagi`;
    }
  } else if (dominantWearPercent >= 65) {
    status = 'attention';
    colorVariant = 'peach';
    if (isTimeDominant) {
      textBadge = `Mendekati Waktu (${remainingDays} hari)`;
    } else {
      textBadge = `Mendekati Jadwal (${remainingKm.toLocaleString('id-ID')} KM)`;
    }
  }

  return {
    status,
    percentUsed: dominantWearPercent,
    remainingKm,
    remainingDays,
    distanceTravelled,
    daysElapsed,
    targetKmInterval,
    targetDaysInterval,
    isTimeDominant,
    textBadge,
    isOverdue: status === 'overdue',
    colorVariant
  };
}
