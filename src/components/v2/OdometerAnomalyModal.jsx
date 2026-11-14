export default function OdometerAnomalyModal({
  isOpen,
  validationData,
  onConfirm,
  onCancel
}) {
  if (!isOpen || !validationData) return null;

  const isDrop = validationData.type === 'drop';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="fixed inset-0" onClick={onCancel} />

      <div 
        className="relative w-full max-w-sm bg-canvas border border-hairline rounded-xl shadow-2xl p-5 z-10 animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warning Icon Badge */}
        <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-3 text-amber-600 dark:text-amber-400">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
            <path d="M12 9v4"/><path d="M12 17h.01"/>
          </svg>
        </div>

        {/* Title */}
        <h3 className="text-title-sm font-semibold text-ink font-display leading-tight mb-2">
          {validationData.title}
        </h3>

        {/* Message */}
        <p className="text-xs text-body leading-relaxed mb-3">
          {validationData.message}
        </p>

        {/* Impact Box for Spikes */}
        {validationData.impactText && (
          <div className="p-3 rounded-lg bg-surface-soft border border-hairline mb-3.5 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">
              Dampak Pembaruan:
            </span>
            <p className="text-[11px] text-muted leading-relaxed">
              {validationData.impactText}
            </p>
          </div>
        )}

        <p className="text-[11px] text-muted font-medium mb-4">
          {validationData.question}
        </p>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 btn-secondary h-11 rounded-lg text-xs font-semibold cursor-pointer"
          >
            {validationData.cancelLabel || 'Batal'}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 btn-primary h-11 rounded-lg text-xs font-semibold cursor-pointer"
          >
            {validationData.confirmLabel || 'Lanjutkan'}
          </button>
        </div>
      </div>
    </div>
  );
}
