import { useState } from 'react';

export default function RetroactiveWizardModal({
  isOpen,
  onClose,
  vehicle,
  onSaveBaseline
}) {
  const [engineOilTiming, setEngineOilTiming] = useState('just_now'); // 'just_now' | 'one_month' | 'unknown'
  const [generalTiming, setGeneralTiming] = useState('unknown'); // 'just_now' | 'two_months' | 'unknown'
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !vehicle) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    const currentKm = Number(vehicle.currentKm) || 0;
    const today = new Date();

    const baselineRecords = [];

    // 1. Oli Mesin Baseline
    if (engineOilTiming === 'just_now') {
      baselineRecords.push({
        taskId: 'engine_oil',
        taskName: 'Ganti Oli Mesin',
        category: 'fluids',
        km: currentKm,
        date: today.toISOString().split('T')[0],
        notes: 'Catatan awal setup motor'
      });
    } else if (engineOilTiming === 'one_month') {
      const pastDate = new Date();
      pastDate.setDate(today.getDate() - 30);
      baselineRecords.push({
        taskId: 'engine_oil',
        taskName: 'Ganti Oli Mesin',
        category: 'fluids',
        km: Math.max(0, currentKm - 800),
        date: pastDate.toISOString().split('T')[0],
        notes: 'Estimasi ganti ~1 bulan lalu'
      });
    }

    // 2. Servis Rutin Baseline
    if (generalTiming === 'just_now') {
      baselineRecords.push({
        taskId: 'general_service',
        taskName: 'Servis Rutin Berkala',
        category: 'general',
        km: currentKm,
        date: today.toISOString().split('T')[0],
        notes: 'Catatan awal setup motor'
      });
    } else if (generalTiming === 'two_months') {
      const pastDate = new Date();
      pastDate.setDate(today.getDate() - 60);
      baselineRecords.push({
        taskId: 'general_service',
        taskName: 'Servis Rutin Berkala',
        category: 'general',
        km: Math.max(0, currentKm - 1500),
        date: pastDate.toISOString().split('T')[0],
        notes: 'Estimasi servis ~2 bulan lalu'
      });
    }

    await onSaveBaseline(baselineRecords);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div 
        className="relative w-full max-w-md bg-canvas border border-hairline rounded-md shadow-2xl p-5 z-10 animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-hairline">
          <h3 className="text-title-md font-semibold text-ink font-display">
            Kapan Terakhir Kali Servis?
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
          {/* Oli Mesin Question */}
          <div className="space-y-2">
            <label className="block text-caption font-semibold text-ink">
              Terakhir Ganti Oli Mesin
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Baru saja', value: 'just_now' },
                { label: '~1 bulan lalu', value: 'one_month' },
                { label: 'Lupa / Belum', value: 'unknown' }
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setEngineOilTiming(opt.value)}
                  className={`h-[38px] px-2 rounded-sm border text-xs text-center cursor-pointer transition-colors ${
                    engineOilTiming === opt.value
                      ? 'border-signature-coral bg-signature-coral/5 text-signature-coral font-semibold'
                      : 'border-hairline bg-surface-soft text-muted hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Servis Rutin Question */}
          <div className="space-y-2">
            <label className="block text-caption font-semibold text-ink">
              Terakhir Servis Rutin / CVT
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Baru saja', value: 'just_now' },
                { label: '~2 bulan lalu', value: 'two_months' },
                { label: 'Lupa / Belum', value: 'unknown' }
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setGeneralTiming(opt.value)}
                  className={`h-[38px] px-2 rounded-sm border text-xs text-center cursor-pointer transition-colors ${
                    generalTiming === opt.value
                      ? 'border-signature-coral bg-signature-coral/5 text-signature-coral font-semibold'
                      : 'border-hairline bg-surface-soft text-muted hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-3 border-t border-hairline flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 btn-secondary"
            >
              Lewati
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 btn-primary"
            >
              {isSubmitting ? 'Menyimpan...' : 'Terapkan Estimasi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
