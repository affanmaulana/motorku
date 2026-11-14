import { calculateDualMetricWear } from '../../utils/wearEngine';

export default function ComponentHealthCard({ 
  pillarKey, 
  title, 
  subtitle, 
  icon,
  healthData, 
  currentKm, 
  vehicleInfo, 
  onLogClick 
}) {
  const health = calculateDualMetricWear(pillarKey, currentKm, healthData, vehicleInfo);

  // Status Badge styles
  const getBadgeStyle = () => {
    switch (health.colorVariant) {
      case 'mint':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      case 'peach':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      case 'coral':
        return 'bg-red-500/10 text-signature-coral border-red-500/20';
      default:
        return 'bg-surface-soft text-muted border-hairline';
    }
  };

  const getProgressBarColor = () => {
    switch (health.colorVariant) {
      case 'mint':
        return 'bg-emerald-500';
      case 'peach':
        return 'bg-amber-500';
      case 'coral':
        return 'bg-signature-coral';
      default:
        return 'bg-hairline';
    }
  };

  const isApplicable = health.status !== 'not_applicable';

  const formatLastRecorded = () => {
    const parts = [];
    if (healthData?.lastReplacedKm) {
      parts.push(`${Number(healthData.lastReplacedKm).toLocaleString('id-ID')} KM`);
    }
    if (healthData?.lastReplacedDate) {
      try {
        const d = new Date(healthData.lastReplacedDate);
        parts.push(d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }));
      } catch {
        // ignore
      }
    }
    return parts.length > 0 ? parts.join(' • ') : '-';
  };

  return (
    <div className="flex flex-col gap-2.5">
      {/* Title & Status Badge Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-muted text-base flex-shrink-0">{icon}</span>
          <div>
            <h4 className="text-sm font-semibold text-ink leading-tight">{title}</h4>
            <p className="text-[11px] text-muted">{subtitle}</p>
          </div>
        </div>
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getBadgeStyle()}`}>
          {health.textBadge}
        </span>
      </div>

      {/* Progress Bar (Only for applicable items) */}
      {isApplicable && health.status !== 'unknown' && (
        <div className="space-y-1">
          <div className="w-full h-1.5 bg-surface-soft rounded-full overflow-hidden border border-hairline/50">
            <div 
              className={`h-full transition-all duration-500 rounded-full ${getProgressBarColor()}`}
              style={{ width: `${health.percentUsed}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-muted font-medium">
            <span>
              Terakhir: {formatLastRecorded()}
            </span>
            <span>
              {health.status === 'overdue' 
                ? 'Jatuh tempo'
                : health.isTimeDominant && health.remainingDays !== null
                ? `Sisa ${health.remainingDays} hari`
                : `Sisa ${health.remainingKm.toLocaleString('id-ID')} KM`}
            </span>
          </div>
        </div>
      )}

      {/* Action Trigger */}
      {isApplicable && (
        <div className="flex justify-end pt-0.5">
          <button
            onClick={() => onLogClick({ 
              taskId: pillarKey, 
              taskName: title, 
              category: pillarKey === 'general_service' ? 'general' : 'fluids' 
            })}
            className="text-xs font-semibold text-link hover:underline inline-flex items-center gap-1 cursor-pointer py-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            <span>{health.status === 'unknown' ? 'Catat Servis Terakhir' : 'Sudah Ganti / Servis'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
