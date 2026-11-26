import ComponentHealthCard from './ComponentHealthCard';

export default function HealthSection({ vehicle, onLogClick, onOpenSettings }) {
  if (!vehicle) return null;

  const currentKm = vehicle.currentKm || 0;
  const healthStatus = vehicle.healthStatus || {};
  const vehicleInfo = {
    type: vehicle.motorType || 'matic',
    modelId: vehicle.modelId || vehicle.type || ''
  };

  const pillars = [
    {
      key: 'engine_oil',
      title: 'Oli Mesin',
      subtitle: `Rekomendasi ganti tiap ${(healthStatus.engine_oil?.intervalKm || 2000).toLocaleString('id-ID')} KM`,
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-signature-coral" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
        </svg>
      )
    },
    {
      key: 'transmission_oil',
      title: 'Oli Gardan (Final Drive)',
      subtitle: `Rekomendasi ganti tiap ${(healthStatus.transmission_oil?.intervalKm || 8000).toLocaleString('id-ID')} KM`,
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3"/>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
        </svg>
      )
    },
    {
      key: 'coolant',
      title: 'Air Radiator (Coolant)',
      subtitle: 'Kuras rutin tiap 12.000 KM',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-link" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
        </svg>
      )
    },
    {
      key: 'general_service',
      title: 'Servis Rutin Berkala',
      subtitle: `Tune up, CVT & rem tiap ${(healthStatus.general_service?.intervalKm || 4000).toLocaleString('id-ID')} KM`,
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
        </svg>
      )
    }
  ];

  return (
    <div className="bg-canvas border border-hairline rounded-md p-4 sm:p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-title-sm font-semibold text-ink font-display">Kondisi Komponen Utama</h3>
          <p className="text-[11px] text-muted">Pantau sisa kilometer sebelum waktu servis berikutnya.</p>
        </div>
        {onOpenSettings && (
          <button
            onClick={onOpenSettings}
            className="text-[11px] font-semibold text-link hover:underline inline-flex items-center gap-1 cursor-pointer py-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            <span>Atur Target KM</span>
          </button>
        )}
      </div>

      {/* Flat Single Surface: Item rows separated by hairline dividers (No nested cards) */}
      <div className="space-y-4">
        {pillars.map((pillar, idx) => (
          <div key={pillar.key} className={idx < pillars.length - 1 ? 'border-b border-hairline pb-4' : ''}>
            <ComponentHealthCard
              pillarKey={pillar.key}
              title={pillar.title}
              subtitle={pillar.subtitle}
              icon={pillar.icon}
              healthData={healthStatus[pillar.key]}
              currentKm={currentKm}
              vehicleInfo={vehicleInfo}
              onLogClick={onLogClick}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
