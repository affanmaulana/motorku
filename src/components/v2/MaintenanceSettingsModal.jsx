import { useState, useEffect } from 'react';

export default function MaintenanceSettingsModal({
  isOpen,
  onClose,
  vehicle,
  onSave,
  onResetVehicle
}) {
  const [dailyKm, setDailyKm] = useState('25');
  const [engineOilKm, setEngineOilKm] = useState('2.000');
  const [generalServiceKm, setGeneralServiceKm] = useState('4.000');
  const [transOilKm, setTransOilKm] = useState('8.000');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const formatKm = (val) => {
    const num = Number(val);
    return num ? num.toLocaleString('id-ID') : '';
  };

  const parseKm = (val) => {
    if (typeof val === 'number') return val;
    return Number(String(val).replace(/\D/g, '')) || 0;
  };

  const handleKmInput = (setter) => (e) => {
    const rawVal = e.target.value.replace(/\D/g, '');
    if (!rawVal) {
      setter('');
      return;
    }
    setter(Number(rawVal).toLocaleString('id-ID'));
  };

  useEffect(() => {
    if (isOpen && vehicle) {
      setDailyKm(formatKm(vehicle.customDailyKm || 25));
      const hs = vehicle.healthStatus || {};
      setEngineOilKm(formatKm(hs.engine_oil?.intervalKm || 2000));
      setGeneralServiceKm(formatKm(hs.general_service?.intervalKm || 4000));
      setTransOilKm(formatKm(hs.transmission_oil?.intervalKm || 8000));
      setIsSubmitting(false);
      setConfirmReset(false);
    }
  }, [isOpen, vehicle]);

  if (!isOpen || !vehicle) return null;

  const isMatic = vehicle.motorType !== 'manual';
  const currentDailyNum = parseKm(dailyKm);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    await onSave({
      customDailyKm: parseKm(dailyKm) || 25,
      intervals: {
        engine_oil: parseKm(engineOilKm) || 2000,
        general_service: parseKm(generalServiceKm) || 4000,
        ...(isMatic ? { transmission_oil: parseKm(transOilKm) || 8000 } : {})
      }
    });
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div
        className="relative w-full max-w-md bg-canvas border border-hairline rounded-t-md sm:rounded-md shadow-2xl p-5 z-10 animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-hairline">
          <h3 className="text-title-md font-semibold text-ink font-display">
            Pengaturan
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-hairline flex items-center justify-center text-muted hover:text-ink hover:bg-surface-soft transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Rata-rata Pemakaian Harian */}
          <div className="space-y-2">
            <label className="block text-caption font-semibold text-ink">
              Rata-rata Pemakaian Harian
            </label>

            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Santai (10 KM)', value: 10 },
                { label: 'Normal (25 KM)', value: 25 },
                { label: 'Tinggi (50 KM)', value: 50 }
              ].map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setDailyKm(formatKm(preset.value))}
                  className={`h-[38px] px-2 rounded-sm border text-xs text-center cursor-pointer transition-colors ${
                    currentDailyNum === preset.value
                      ? 'border-signature-coral bg-signature-coral/5 text-signature-coral font-semibold'
                      : 'border-hairline bg-surface-soft text-muted hover:text-ink'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={dailyKm}
                onChange={handleKmInput(setDailyKm)}
                placeholder="25"
                className="text-input px-4 pr-20 font-sans"
              />
              <span className="absolute inset-y-0 right-0 pr-4 flex items-center text-caption text-muted font-bold pointer-events-none">
                KM / hari
              </span>
            </div>
          </div>

          {/* 2. Target Interval Servis */}
          <div className="space-y-3 pt-3 border-t border-hairline">
            <label className="block text-caption font-semibold text-ink">
              Target Interval Servis
            </label>

            {/* Oli Mesin */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-body-md text-ink flex-1">Oli Mesin</span>
              <div className="relative w-36">
                <input
                  type="text"
                  inputMode="numeric"
                  value={engineOilKm}
                  onChange={handleKmInput(setEngineOilKm)}
                  className="text-input px-3 pr-10 font-sans text-right"
                />
                <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-caption text-muted font-bold pointer-events-none">
                  KM
                </span>
              </div>
            </div>

            {/* Servis Rutin */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-body-md text-ink flex-1">Servis Rutin / CVT</span>
              <div className="relative w-36">
                <input
                  type="text"
                  inputMode="numeric"
                  value={generalServiceKm}
                  onChange={handleKmInput(setGeneralServiceKm)}
                  className="text-input px-3 pr-10 font-sans text-right"
                />
                <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-caption text-muted font-bold pointer-events-none">
                  KM
                </span>
              </div>
            </div>

            {/* Oli Gardan */}
            {isMatic && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-body-md text-ink flex-1">Oli Gardan</span>
                <div className="relative w-36">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={transOilKm}
                    onChange={handleKmInput(setTransOilKm)}
                    className="text-input px-3 pr-10 font-sans text-right"
                  />
                  <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-caption text-muted font-bold pointer-events-none">
                    KM
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-hairline space-y-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="w-1/3 btn-secondary h-[44px] py-0 flex items-center justify-center rounded-sm text-caption font-medium cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 btn-primary h-[44px] py-0 flex items-center justify-center rounded-sm text-caption font-semibold cursor-pointer"
              >
                {isSubmitting ? 'Menyimpan...' : 'Simpan Pengaturan'}
              </button>
            </div>

            {onResetVehicle && (
              confirmReset ? (
                <div className="pt-2 space-y-2 animate-fade-in">
                  <p className="text-xs text-signature-coral font-medium text-center">
                    Ganti motor di Dashboard? Data riwayat servis motor saat ini akan di-reset.
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="flex-1 btn-secondary"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={onResetVehicle}
                      className="flex-1 h-[44px] px-4 rounded-sm bg-signature-coral text-white hover:opacity-90 text-caption font-semibold inline-flex items-center justify-center cursor-pointer transition-opacity"
                    >
                      Ya, Ganti Motor
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full h-[44px] px-4 rounded-sm border border-signature-coral/30 bg-signature-coral/5 text-signature-coral hover:bg-signature-coral/10 text-caption font-semibold inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  Ganti Motor
                </button>
              )
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
