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
        className="relative w-full max-w-md bg-canvas border border-hairline rounded-xl shadow-2xl p-5 z-10 animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-signature-coral">
              Setup Awal Cepat
            </span>
            <h3 className="text-title-sm font-semibold text-ink font-display mt-0.5 leading-tight">
              Kapan Terakhir Kali Servis?
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full border border-hairline flex items-center justify-center text-muted hover:text-ink cursor-pointer"
          >
            ✕
          </button>
        </div>

        <p className="text-xs text-muted leading-relaxed mb-4">
          Pilih perkiraan untuk memudahkan penghitungan umur oli dan kalender servis pertamamu:
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Oli Mesin Question */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink">
              1. Terakhir Ganti Oli Mesin:
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setEngineOilTiming('just_now')}
                className={`p-2.5 rounded-lg border text-xs text-left cursor-pointer transition-colors ${
                  engineOilTiming === 'just_now'
                    ? 'border-signature-coral bg-signature-coral/5 text-signature-coral font-semibold'
                    : 'border-hairline bg-surface-soft text-muted hover:text-ink'
                }`}
              >
                Baru saja
              </button>
              <button
                type="button"
                onClick={() => setEngineOilTiming('one_month')}
                className={`p-2.5 rounded-lg border text-xs text-left cursor-pointer transition-colors ${
                  engineOilTiming === 'one_month'
                    ? 'border-signature-coral bg-signature-coral/5 text-signature-coral font-semibold'
                    : 'border-hairline bg-surface-soft text-muted hover:text-ink'
                }`}
              >
                ~1 bulan lalu
              </button>
              <button
                type="button"
                onClick={() => setEngineOilTiming('unknown')}
                className={`p-2.5 rounded-lg border text-xs text-left cursor-pointer transition-colors ${
                  engineOilTiming === 'unknown'
                    ? 'border-signature-coral bg-signature-coral/5 text-signature-coral font-semibold'
                    : 'border-hairline bg-surface-soft text-muted hover:text-ink'
                }`}
              >
                Lupa / Belum
              </button>
            </div>
          </div>

          {/* Servis Rutin Question */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink">
              2. Terakhir Servis Rutin / CVT:
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setGeneralTiming('just_now')}
                className={`p-2.5 rounded-lg border text-xs text-left cursor-pointer transition-colors ${
                  generalTiming === 'just_now'
                    ? 'border-signature-coral bg-signature-coral/5 text-signature-coral font-semibold'
                    : 'border-hairline bg-surface-soft text-muted hover:text-ink'
                }`}
              >
                Baru saja
              </button>
              <button
                type="button"
                onClick={() => setGeneralTiming('two_months')}
                className={`p-2.5 rounded-lg border text-xs text-left cursor-pointer transition-colors ${
                  generalTiming === 'two_months'
                    ? 'border-signature-coral bg-signature-coral/5 text-signature-coral font-semibold'
                    : 'border-hairline bg-surface-soft text-muted hover:text-ink'
                }`}
              >
                ~2 bulan lalu
              </button>
              <button
                type="button"
                onClick={() => setGeneralTiming('unknown')}
                className={`p-2.5 rounded-lg border text-xs text-left cursor-pointer transition-colors ${
                  generalTiming === 'unknown'
                    ? 'border-signature-coral bg-signature-coral/5 text-signature-coral font-semibold'
                    : 'border-hairline bg-surface-soft text-muted hover:text-ink'
                }`}
              >
                Lupa / Belum
              </button>
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 btn-secondary h-11 rounded-lg text-xs font-medium cursor-pointer"
            >
              Lewati
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 btn-primary h-11 rounded-lg text-xs font-semibold cursor-pointer"
            >
              {isSubmitting ? 'Menyimpan...' : 'Terapkan Estimasi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
