/**
 * Motorku V2 — Component Health Calculator
 * Pure utility function to determine maintenance status, remaining KM, and wear percentage.
 */

// List of models with Liquid-Cooled engines (Radiator Coolant)
const LIQUID_COOLED_MODELS = [
  'honda-vario-125',
  'honda-vario-160',
  'honda-pcx-160',
  'honda-adv-160',
  'yamaha-nmax-155',
  'yamaha-aerox-155',
  'yamaha-lexi-125',
  'yamaha-vixion',
  'yamaha-r15',
  'suzuki-satria-f150'
];

/**
 * Checks if a motor model requires coolant (radiator fluid).
 */
export function isLiquidCooled(motorModelId) {
  if (!motorModelId) return false;
  return LIQUID_COOLED_MODELS.includes(motorModelId.toLowerCase());
}

/**
 * Calculates component health status based on odometer difference and interval.
 * 
 * @param {string} componentKey - 'engine_oil' | 'transmission_oil' | 'coolant' | 'general_service'
 * @param {number} currentKm - Current vehicle odometer
 * @param {object} healthData - { lastReplacedKm, lastReplacedDate, intervalKm }
 * @param {object} vehicleInfo - { type, modelId }
 * @returns {object} - Status calculation result
 */
export function calculateComponentHealth(componentKey, currentKm, healthData, vehicleInfo = {}) {
  const motorType = vehicleInfo.type || 'matic'; // 'matic' | 'manual'
  const modelId = vehicleInfo.modelId || '';

  // 1. Check Not Applicable conditions
  if (componentKey === 'transmission_oil' && motorType === 'manual') {
    return {
      status: 'not_applicable',
      percentUsed: 0,
      remainingKm: 0,
      distanceTravelled: 0,
      textBadge: 'Tidak Berlaku (Manual)',
      isOverdue: false,
      colorVariant: 'muted'
    };
  }

  if (componentKey === 'coolant' && !isLiquidCooled(modelId)) {
    return {
      status: 'not_applicable',
      percentUsed: 0,
      remainingKm: 0,
      distanceTravelled: 0,
      textBadge: 'Pendingin Udara',
      isOverdue: false,
      colorVariant: 'muted'
    };
  }

  // 2. Check Unknown / Not Recorded condition
  const lastKm = healthData?.lastReplacedKm;
  const intervalKm = healthData?.intervalKm || (
    componentKey === 'engine_oil' ? 2000 :
    componentKey === 'transmission_oil' ? 8000 :
    componentKey === 'coolant' ? 12000 : 4000
  );

  if (lastKm === null || lastKm === undefined || isNaN(lastKm)) {
    return {
      status: 'unknown',
      percentUsed: 0,
      remainingKm: intervalKm,
      distanceTravelled: 0,
      textBadge: 'Belum Dicatat',
      isOverdue: false,
      colorVariant: 'muted'
    };
  }

  // 3. Calculate Wear & Remaining distance
  const current = Number(currentKm) || 0;
  const last = Number(lastKm) || 0;
  const distanceTravelled = Math.max(0, current - last);
  const remainingKm = intervalKm - distanceTravelled;
  const percentUsed = Math.min(100, Math.round((distanceTravelled / intervalKm) * 100));

  let status = 'safe';
  let textBadge = 'Aman';
  let colorVariant = 'mint';

  if (remainingKm <= 0) {
    status = 'overdue';
    textBadge = `Lewat ${Math.abs(remainingKm).toLocaleString('id-ID')} KM`;
    colorVariant = 'coral';
  } else if (remainingKm <= intervalKm * 0.2) {
    status = 'warning';
    textBadge = `Waktunya Ganti (${remainingKm.toLocaleString('id-ID')} KM lagi)`;
    colorVariant = 'peach';
  } else if (remainingKm <= intervalKm * 0.35) {
    status = 'attention';
    textBadge = `Mendekati Jadwal (${remainingKm.toLocaleString('id-ID')} KM)`;
    colorVariant = 'peach';
  }

  return {
    status,
    percentUsed,
    remainingKm,
    distanceTravelled,
    textBadge,
    isOverdue: remainingKm <= 0,
    colorVariant
  };
}
