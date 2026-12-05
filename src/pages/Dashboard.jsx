import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useServiceHistory } from '../context/ServiceHistoryContext';
import InputForm from '../components/InputForm';
import HealthSection from '../components/v2/HealthSection';
import ServiceLedger from '../components/v2/ServiceLedger';
import QuickLogModal from '../components/v2/QuickLogModal';
import SmartBundleCard from '../components/v2/SmartBundleCard';
import PredictiveTimeline from '../components/v2/PredictiveTimeline';
import OdometerAnomalyModal from '../components/v2/OdometerAnomalyModal';
import RetroactiveWizardModal from '../components/v2/RetroactiveWizardModal';
import MaintenanceSettingsModal from '../components/v2/MaintenanceSettingsModal';
import { validateOdometerChange } from '../utils/odometerValidator';
import { projectServiceTimeline, evaluateSmartBundling } from '../utils/predictiveEngine';

export default function Dashboard() {
  const navigate = useNavigate();
  const { vehicle, isLoading, setupVehicle, addServiceLog, updateServiceLog, updateOdometer, updateVehicleSettings, deleteServiceLog, resetVehicle } = useServiceHistory();

  // Modal State
  const [activeTaskForLog, setActiveTaskForLog] = useState(null);
  const [isEditKmOpen, setIsEditKmOpen] = useState(false);
  const [newKmInput, setNewKmInput] = useState('');
  
  // Phase 2 State
  const [anomalyValidation, setAnomalyValidation] = useState(null);
  const [pendingKmToSave, setPendingKmToSave] = useState(null);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const handleSaveLog = async (logData) => {
    if (logData.isEdit && logData.id) {
      await updateServiceLog(logData.id, logData);
    } else {
      await addServiceLog(logData);
    }
  };

  const handleOpenEditLog = (log) => {
    setActiveTaskForLog({
      isEdit: true,
      id: log.id,
      taskId: log.taskId,
      taskName: log.taskName,
      category: log.category,
      km: log.km,
      date: log.date,
      workshop: log.workshop,
      notes: log.notes
    });
  };

  const handleSetupSubmit = async ({ type, km }) => {
    await setupVehicle({
      type,
      km
    });
    // Open retroactive baseline setup right after vehicle setup
    setIsWizardOpen(true);
  };

  const handleUpdateKmSubmit = async (e) => {
    e.preventDefault();
    if (!newKmInput || !vehicle) return;
    const rawKm = typeof newKmInput === 'string' ? newKmInput.replace(/\./g, '') : newKmInput;
    const nextKm = Number(rawKm);

    // Validate odometer anomaly (drop / spike)
    const validation = validateOdometerChange(vehicle.currentKm, nextKm, vehicle.lastOdometerUpdate);
    if (validation.type === 'drop' || validation.type === 'spike') {
      setPendingKmToSave(nextKm);
      setAnomalyValidation(validation);
      return;
    }

    await updateOdometer(nextKm);
    setIsEditKmOpen(false);
  };

  const handleConfirmAnomaly = async () => {
    if (pendingKmToSave !== null) {
      await updateOdometer(pendingKmToSave);
      setPendingKmToSave(null);
    }
    setAnomalyValidation(null);
    setIsEditKmOpen(false);
  };

  const handleCancelAnomaly = () => {
    setPendingKmToSave(null);
    setAnomalyValidation(null);
  };

  const handleSaveBaselineLogs = async (records) => {
    for (const record of records) {
      await addServiceLog(record);
    }
  };

  const handleEditKmChange = (e) => {
    const rawVal = e.target.value.replace(/\D/g, '');
    if (!rawVal) {
      setNewKmInput('');
      return;
    }
    setNewKmInput(Number(rawVal).toLocaleString('id-ID'));
  };

  if (isLoading) {
    return (
      <div className="max-w-lg mx-auto px-lg py-12 flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 rounded-full border-3 border-hairline border-t-signature-coral animate-spin" />
        <p className="text-xs text-muted font-medium">Memuat data motormu...</p>
      </div>
    );
  }

  // Skenario 1: Belum ada motor yang disimpan di Dashboard
  if (!vehicle) {
    return (
      <div className="max-w-lg mx-auto px-lg py-8 animate-fade-in-up">
        {/* Back Link */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-xs text-muted hover:text-ink transition-colors mb-4 group cursor-pointer font-medium"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/>
          </svg>
          Kembali ke Kalkulator
        </button>

        {/* Setup Card using existing InputForm component */}
        <div className="bg-canvas border border-hairline rounded-md p-5 shadow-sm">
          <div className="mb-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-signature-coral">Dashboard Pribadi</span>
            <h2 className="text-title-md font-semibold text-ink font-display mt-0.5">
              Mulai Buku Servis Motormu
            </h2>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Pilih tipe motor dan masukkan kilometer saat ini. Data tersimpan aman di browser tanpa perlu registrasi.
            </p>
          </div>

          <InputForm 
            onSubmit={handleSetupSubmit} 
            submitText="Buka Dashboard Motorku" 
          />
        </div>
      </div>
    );
  }

  // Skenario 2: Dashboard Aktif (Mobile Centered)
  return (
    <div className="max-w-lg mx-auto px-lg py-6 space-y-4 animate-fade-in">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-xs text-muted hover:text-ink transition-colors group cursor-pointer font-medium py-1"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/>
          </svg>
          Kalkulator Cepat
        </button>

        <button
          onClick={() => setIsSettingsOpen(true)}
          className="flex items-center gap-1.5 text-xs text-muted hover:text-ink font-medium cursor-pointer py-1 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          Pengaturan
        </button>
      </div>

      {/* Single Surface Vehicle Header Card */}
      <div className="bg-canvas border border-hairline rounded-md p-4 sm:p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface-soft border border-hairline mb-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-signature-coral" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                {vehicle.motorType === 'matic' ? 'Matic' : 'Manual'}
              </span>
            </div>
            <h2 className="text-title-lg font-semibold text-ink font-display leading-tight">
              {vehicle.modelName}
            </h2>
          </div>

          {/* Odometer Display & Edit Trigger */}
          <div className="text-right flex-shrink-0">
            <span className="text-[10px] text-muted uppercase tracking-widest font-bold block mb-0.5">Odometer</span>
            <div className="flex items-center justify-end gap-1.5">
              <span className="text-title-lg font-bold text-signature-coral font-display">
                {Number(vehicle.currentKm).toLocaleString('id-ID')}
              </span>
              <span className="text-xs text-muted font-normal">KM</span>
              <button
                onClick={() => {
                  setNewKmInput(vehicle.currentKm ? Number(vehicle.currentKm).toLocaleString('id-ID') : '');
                  setIsEditKmOpen(true);
                }}
                className="w-6 h-6 rounded border border-hairline flex items-center justify-center text-muted hover:text-ink hover:bg-surface-soft transition-colors cursor-pointer ml-1"
                title="Edit Odometer"
                aria-label="Edit Odometer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Edit KM Form Drawer */}
        {isEditKmOpen && (
          <form onSubmit={handleUpdateKmSubmit} className="mt-3 pt-3 border-t border-hairline flex items-center gap-2 animate-fade-in">
            <div className="relative flex-1">
              <input
                type="text"
                inputMode="numeric"
                value={newKmInput}
                onChange={handleEditKmChange}
                placeholder="Contoh: 12.000"
                className="text-input px-4 pr-12 font-sans"
                autoFocus
              />
              <span className="absolute inset-y-0 right-0 pr-4 flex items-center text-caption text-muted font-bold pointer-events-none">
                KM
              </span>
            </div>
            <button
              type="submit"
              className="btn-primary h-[44px] px-4 py-0 flex items-center justify-center rounded-sm text-caption font-semibold cursor-pointer"
            >
              Simpan
            </button>
            <button
              type="button"
              onClick={() => setIsEditKmOpen(false)}
              className="btn-secondary h-[44px] px-3.5 py-0 flex items-center justify-center rounded-sm text-caption font-medium cursor-pointer"
            >
              Batal
            </button>
          </form>
        )}
      </div>

      {/* 4 Pillars Component Health Section */}
      <HealthSection
        vehicle={vehicle}
        onLogClick={(taskInfo) => setActiveTaskForLog(taskInfo)}
      />

      <button
        type="button"
        onClick={() => {
          localStorage.setItem('motorkuData', JSON.stringify({
            type: vehicle.type,
            km: vehicle.currentKm
          }));
          navigate('/detail');
        }}
        className="w-full btn-secondary"
      >
        Lihat Jadwal Servis Lengkap →
      </button>

      {/* Smart Service Bundling Card (Phase 2) */}
      {(() => {
        const bundle = evaluateSmartBundling(vehicle);
        return bundle ? (
          <SmartBundleCard
            bundleData={bundle}
            onActionClick={(task) => setActiveTaskForLog({
              taskId: task.key,
              taskName: task.name,
              category: task.key === 'general_service' ? 'general' : 'fluids'
            })}
          />
        ) : null;
      })()}

      {/* Predictive Calendar Timeline (Phase 2) */}
      {(() => {
        const projections = projectServiceTimeline(vehicle);
        return projections.length > 0 ? (
          <PredictiveTimeline
            projections={projections}
          />
        ) : null;
      })()}

      {/* Chronological Service Ledger */}
      <ServiceLedger
        logs={vehicle.serviceLogs || []}
        onEditLog={handleOpenEditLog}
      />

      {/* Quick-Log Bottom Sheet Modal (Add / Edit) */}
      <QuickLogModal
        isOpen={Boolean(activeTaskForLog)}
        onClose={() => setActiveTaskForLog(null)}
        taskInfo={activeTaskForLog}
        currentVehicleKm={vehicle.currentKm}
        vehicleType={vehicle.type}
        onSave={handleSaveLog}
        onDelete={deleteServiceLog}
      />

      {/* Maintenance Preferences Settings Modal (Target KM & Daily Usage) */}
      <MaintenanceSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        vehicle={vehicle}
        onSave={updateVehicleSettings}
        onResetVehicle={() => {
          setIsSettingsOpen(false);
          resetVehicle();
        }}
      />

      {/* Odometer Anomaly Modal (Typo / Gap Confirmation) */}
      <OdometerAnomalyModal
        isOpen={Boolean(anomalyValidation)}
        validationData={anomalyValidation}
        onConfirm={handleConfirmAnomaly}
        onCancel={handleCancelAnomaly}
      />

      {/* Retroactive Onboarding Wizard Modal */}
      <RetroactiveWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        vehicle={vehicle}
        onSaveBaseline={handleSaveBaselineLogs}
      />
    </div>
  );
}
