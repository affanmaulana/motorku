import { useState, useEffect, useMemo } from 'react';
import serviceData from '../../data/serviceData.json';

export default function QuickLogModal({ isOpen, onClose, taskInfo, currentVehicleKm, vehicleType, onSave, onDelete }) {
  const isEditing = Boolean(taskInfo?.isEdit);
  const [km, setKm] = useState(currentVehicleKm || 0);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [showDetails, setShowDetails] = useState(false);
  const [workshop, setWorkshop] = useState('');
  const [notes, setNotes] = useState('');
  const [checkedItems, setCheckedItems] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isGeneralService = taskInfo?.taskId === 'general_service';

  const serviceChecklist = useMemo(() => {
    if (!isGeneralService || !vehicleType) return [];
    const seen = new Set();
    const items = [];
    for (const block of serviceData) {
      if (!block.model_ids?.includes(vehicleType)) continue;
      for (const item of [...(block.must_do || []), ...(block.check || [])]) {
        if (item.only_for && !item.only_for.includes(vehicleType)) continue;
        if (!item.task || seen.has(item.task)) continue;
        seen.add(item.task);
        items.push({
          task: item.task,
          interval: item.interval || (item.due_km ? `Tiap ${Number(item.due_km).toLocaleString('id-ID')} KM` : 'Cek Rutin')
        });
      }
    }
    return items;
  }, [isGeneralService, vehicleType]);

  useEffect(() => {
    if (isOpen && taskInfo) {
      if (taskInfo.isEdit) {
        // Mode Edit Catatan
        setKm(taskInfo.km ? Number(taskInfo.km).toLocaleString('id-ID') : '');
        setDate(taskInfo.date || new Date().toISOString().split('T')[0]);
        setWorkshop(taskInfo.workshop || '');
        setNotes(taskInfo.notes || '');
        setCheckedItems(taskInfo.checkedItems || []);
        setShowDetails(Boolean(taskInfo.workshop || taskInfo.notes));
      } else {
        // Mode Tambah Catatan Cepat
        const formatted = currentVehicleKm ? Number(currentVehicleKm).toLocaleString('id-ID') : '';
        setKm(formatted);
        setDate(new Date().toISOString().split('T')[0]);
        setShowDetails(false);
        setWorkshop('');
        setNotes('');
        setCheckedItems([]);
      }
      setIsSubmitting(false);
      setConfirmDelete(false);
    }
  }, [isOpen, taskInfo, currentVehicleKm]);

  const handleKmChange = (e) => {
    const rawVal = e.target.value.replace(/\D/g, '');
    if (!rawVal) {
      setKm('');
      return;
    }
    setKm(Number(rawVal).toLocaleString('id-ID'));
  };

  if (!isOpen || !taskInfo) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    const rawKm = typeof km === 'string' ? km.replace(/\./g, '') : km;
    await onSave({
      id: taskInfo.id,
      isEdit: taskInfo.isEdit,
      taskId: taskInfo.taskId,
      taskName: taskInfo.taskName,
      category: taskInfo.category || (taskInfo.taskId === 'general_service' ? 'general' : 'fluids'),
      km: Number(rawKm) || currentVehicleKm,
      date,
      workshop,
      notes,
      ...(isGeneralService ? { checkedItems } : {})
    });
    setIsSubmitting(false);
    onClose();
  };

  const handleDelete = async () => {
    if (!taskInfo?.id || !onDelete) return;
    await onDelete(taskInfo.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      {/* Click outside to close */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Drawer Card */}
      <div 
        className="relative w-full max-w-md bg-canvas border border-hairline rounded-t-2xl sm:rounded-xl shadow-2xl p-5 z-10 animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Drag Bar (Mobile) */}
        <div className="w-10 h-1 bg-hairline rounded-full mx-auto mb-4 sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
              {isEditing ? 'Edit Riwayat Servis' : 'Catat Riwayat Servis'}
            </span>
            <h3 className="text-title-md font-semibold text-ink font-display mt-0.5">
              {taskInfo.taskName}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-hairline flex items-center justify-center text-muted hover:text-ink hover:bg-surface-soft transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Odometer Field */}
          <div>
            <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5">
              Odometer Servis (KM)
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={km}
                onChange={handleKmChange}
                className="text-input px-4 pr-12 font-sans"
                placeholder="Contoh: 12.000"
              />
              <span className="absolute inset-y-0 right-0 pr-4 flex items-center text-caption text-muted font-bold pointer-events-none">
                KM
              </span>
            </div>
            <p className="text-[11px] text-muted mt-1">Otomatis terisi odometer motormu saat ini.</p>
          </div>

          {/* Date Field */}
          <div>
            <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5">
              Tanggal Dilakukan
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="text-input font-sans"
            />
          </div>

          {/* Checklist Servis Perintilan (khusus Servis Rutin Berkala) */}
          {isGeneralService && serviceChecklist.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-1.5">
                Item Servis yang Dikerjakan
              </label>
              <div className="max-h-[200px] overflow-y-auto border border-hairline rounded-sm divide-y divide-hairline bg-surface-soft/50">
                {serviceChecklist.map((item) => {
                  const isChecked = checkedItems.includes(item.task);
                  return (
                    <label
                      key={item.task}
                      className="flex items-center justify-between gap-3 px-3 py-2.5 cursor-pointer hover:bg-surface-soft transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-caption font-medium text-ink truncate">{item.task}</p>
                        <p className="text-[11px] text-muted">{item.interval}</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          setCheckedItems((prev) =>
                            isChecked ? prev.filter((t) => t !== item.task) : [...prev, item.task]
                          );
                        }}
                        className="w-4 h-4 rounded-sm accent-ink shrink-0 cursor-pointer"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Progressive Disclosure (Accordion for optional fields) */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowDetails(prev => !prev)}
              className="text-xs font-medium text-muted hover:text-ink flex items-center gap-1.5 cursor-pointer py-1"
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className={`w-3.5 h-3.5 transition-transform duration-200 ${showDetails ? 'rotate-90' : ''}`} 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6"/>
              </svg>
              <span>{showDetails ? 'Sembunyikan catatan tambahan' : 'Tambah bengkel & catatan (opsional)'}</span>
            </button>

            {showDetails && (
              <div className="mt-3 space-y-3 pt-2 border-t border-hairline animate-fade-in">
                <div>
                  <label className="block text-[11px] font-semibold text-muted uppercase tracking-wider mb-1">
                    Nama Bengkel / Tempat Servis
                  </label>
                  <input
                    type="text"
                    value={workshop}
                    onChange={(e) => setWorkshop(e.target.value)}
                    placeholder="Contoh: AHASS Setia Budi / Servis Mandiri"
                    className="text-input font-sans"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-muted uppercase tracking-wider mb-1">
                    Catatan Khusus / Merek Sparepart
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: MPX2 10W-30 (650 ml) / baut aman"
                    className="text-input font-sans"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-2 space-y-2">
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
                {isSubmitting ? 'Menyimpan...' : (isEditing ? 'Simpan Perubahan' : 'Simpan ke Buku Servis')}
              </button>
            </div>

            {/* Tombol Hapus khusus saat Edit */}
            {isEditing && (
              confirmDelete ? (
                <div className="pt-2 space-y-2 animate-fade-in">
                  <p className="text-xs text-signature-coral font-medium text-center">
                    Hapus catatan servis ini? Status komponen akan dihitung ulang.
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="flex-1 btn-secondary"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="flex-1 h-[44px] px-4 rounded-sm bg-signature-coral text-white hover:opacity-90 text-caption font-semibold inline-flex items-center justify-center cursor-pointer transition-opacity"
                    >
                      Ya, Hapus
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full h-[44px] px-4 rounded-sm border border-signature-coral/30 bg-signature-coral/5 text-signature-coral hover:bg-signature-coral/10 text-caption font-semibold inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  Hapus Catatan Ini
                </button>
              )
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
