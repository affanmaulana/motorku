import { useState, useEffect } from 'react';

export default function MaintenanceSettingsModal({
  isOpen,
  onClose,
  vehicle,
  onSave
}) {
  const [dailyKm, setDailyKm] = useState(25);
  const [engineOilKm, setEngineOilKm] = useState(2000);
  const [generalServiceKm, setGeneralServiceKm] = useState(4000);
  const [transOilKm, setTransOilKm] = useState(8000);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && vehicle) {
      setDailyKm(vehicle.customDailyKm || 25);
      const hs = vehicle.healthStatus || {};
      setEngineOilKm(hs.engine_oil?.intervalKm || 2000);
      setGeneralServiceKm(hs.general_service?.intervalKm || 4000);
      setTransOilKm(hs.transmission_oil?.intervalKm || 8000);
      setIsSubmitting(false);
    }
  }, [isOpen, vehicle]);

  if (!isOpen || !vehicle) return null;

  const isMatic = vehicle.motorType !== 'manual';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    await onSave({
      customDailyKm: Number(dailyKm) || 25,
      intervals: {
        engine_oil: Number(engineOilKm) || 2000,
        general_service: Number(generalServiceKm) || 4000,
        ...(isMatic ? { transmission_oil: Number(transOilKm) || 8000 } : {})
      }
    });
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div 
        className="relative w-full max-w-md bg-canvas border border-hairline rounded-xl shadow-2xl p-5 z-10 animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-3 border-b border-hairline pb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-signature-coral">
              Preferensi Motor
            </span>
            <h3 className="text-title-sm font-semibold text-ink font-display mt-0.5 leading-tight">
              Atur Target KM & Ritme Harian
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full border border-hairline flex items-center justify-center text-muted hover:text-ink cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Bagian 1: Penggunaan Rata-rata Harian */}
          <div className="space-y-2">
            <div>
              <label className="block text-xs font-semibold text-ink">
                1. Rata-rata Pemakaian Harian
              </label>
              <p className="text-[11px] text-muted">
                Menentukan presisi proyeksi tanggal di kalender & pengingat .ics.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setDailyKm(10)}
                className={`p-2 rounded-lg border text-xs text-center cursor-pointer transition-colors ${
                  dailyKm === 10
                    ? 'border-signature-coral bg-signature-coral/5 text-signature-coral font-semibold'
                    : 'border-hairline bg-surface-soft text-muted hover:text-ink'
                }`}
              >
                Santai (10 KM)
              </button>
              <button
                type="button"
                onClick={() => setDailyKm(25)}
                className={`p-2 rounded-lg border text-xs text-center cursor-pointer transition-colors ${
                  dailyKm === 25
                    ? 'border-signature-coral bg-signature-coral/5 text-signature-coral font-semibold'
                    : 'border-hairline bg-surface-soft text-muted hover:text-ink'
                }`}
              >
                Normal (25 KM)
              </button>
              <button
                type="button"
                onClick={() => setDailyKm(50)}
                className={`p-2 rounded-lg border text-xs text-center cursor-pointer transition-colors ${
                  dailyKm === 50
                    ? 'border-signature-coral bg-signature-coral/5 text-signature-coral font-semibold'
                    : 'border-hairline bg-surface-soft text-muted hover:text-ink'
                }`}
              >
                Tinggi (50 KM)
              </button>
            </div>

            <div className="relative">
              <input
                type="number"
                min="1"
                max="300"
                value={dailyKm}
                onChange={(e) => setDailyKm(e.target.value)}
                placeholder="Atau ketik sendiri"
                className="text-input px-3 pr-16 text-xs font-sans h-10"
              />
              <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-[11px] text-muted font-bold pointer-events-none">
                KM / hari
              </span>
            </div>
          </div>

          {/* Bagian 2: Target KM Interval Servis */}
          <div className="space-y-3 pt-2 border-t border-hairline">
            <div>
              <label className="block text-xs font-semibold text-ink">
                2. Target Interval Servis Komponen
              </label>
              <p className="text-[11px] text-muted">
                Sesuaikan jika kamu memakai oli full-synthetic atau servis lebih cepat.
              </p>
            </div>

            {/* Oli Mesin Interval */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1">
                <span className="text-xs font-medium text-ink block">Oli Mesin</span>
                <span className="text-[10px] text-muted">Bawaan: 2.000 KM</span>
              </div>
              <div className="relative w-32">
                <input
                  type="number"
                  min="500"
                  step="500"
                  value={engineOilKm}
                  onChange={(e) => setEngineOilKm(e.target.value)}
                  className="text-input px-2 pr-8 text-xs font-sans h-9 text-right"
                />
                <span className="absolute inset-y-0 right-0 pr-2 flex items-center text-[10px] text-muted font-bold pointer-events-none">
                  KM
                </span>
              </div>
            </div>

            {/* Servis Rutin Interval */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1">
                <span className="text-xs font-medium text-ink block">Servis Rutin / CVT</span>
                <span className="text-[10px] text-muted">Bawaan: 4.000 KM</span>
              </div>
              <div className="relative w-32">
                <input
                  type="number"
                  min="1000"
                  step="500"
                  value={generalServiceKm}
                  onChange={(e) => setGeneralServiceKm(e.target.value)}
                  className="text-input px-2 pr-8 text-xs font-sans h-9 text-right"
                />
                <span className="absolute inset-y-0 right-0 pr-2 flex items-center text-[10px] text-muted font-bold pointer-events-none">
                  KM
                </span>
              </div>
            </div>

            {/* Oli Gardan Interval (Khusus Matic) */}
            {isMatic && (
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1">
                  <span className="text-xs font-medium text-ink block">Oli Gardan</span>
                  <span className="text-[10px] text-muted">Bawaan: 8.000 KM</span>
                </div>
                <div className="relative w-32">
                  <input
                    type="number"
                    min="2000"
                    step="1000"
                    value={transOilKm}
                    onChange={(e) => setTransOilKm(e.target.value)}
                    className="text-input px-2 pr-8 text-xs font-sans h-9 text-right"
                  />
                  <span className="absolute inset-y-0 right-0 pr-2 flex items-center text-[10px] text-muted font-bold pointer-events-none">
                    KM
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center gap-2 border-t border-hairline">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 btn-secondary h-11 rounded-lg text-xs font-medium cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 btn-primary h-11 rounded-lg text-xs font-semibold cursor-pointer"
            >
              {isSubmitting ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
