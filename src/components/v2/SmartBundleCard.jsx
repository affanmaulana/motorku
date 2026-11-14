export default function SmartBundleCard({ bundleData, onActionClick }) {
  if (!bundleData) return null;

  return (
    <div className="bg-canvas border border-signature-peach/40 rounded-md p-4 sm:p-5 shadow-sm relative overflow-hidden animate-fade-in">
      {/* Accent strip */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-signature-peach" />

      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-signature-peach/20 border border-signature-peach/40 flex items-center justify-center flex-shrink-0 text-signature-coral mt-0.5">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
          </svg>
        </div>

        <div className="flex-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-signature-coral">
            {bundleData.title}
          </span>
          <h4 className="text-sm font-semibold text-ink font-display mt-0.5 leading-tight">
            {bundleData.headline}
          </h4>
          <p className="text-xs text-muted mt-1 leading-relaxed">
            {bundleData.description}
          </p>

          {onActionClick && (
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={() => onActionClick(bundleData.primaryTask)}
                className="btn-primary h-8 px-3 rounded text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-none"
              >
                <span>Catat {bundleData.primaryTask?.name}</span>
              </button>
              {bundleData.secondaryTask && (
                <button
                  onClick={() => onActionClick(bundleData.secondaryTask)}
                  className="btn-secondary h-8 px-3 rounded text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-none"
                >
                  <span>Catat {bundleData.secondaryTask?.name}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
