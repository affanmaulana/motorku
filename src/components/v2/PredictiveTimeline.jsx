export default function PredictiveTimeline({ projections = [], onOpenSettings }) {
  if (!projections || projections.length === 0) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const generateIcsCalendar = (task) => {
    const title = `Servis Motor: ${task.name}`;
    const desc = `Pengingat jadwal servis berkala dari Motorku. Sisa estimasi: ${task.wear?.remainingKm?.toLocaleString('id-ID') || 0} KM.`;
    const dateFormatted = task.projectedDate.replace(/-/g, '');
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Motorku//Service Schedule//ID',
      'BEGIN:VEVENT',
      `SUMMARY:${title}`,
      `DESCRIPTION:${desc}`,
      `DTSTART;VALUE=DATE:${dateFormatted}`,
      `DTEND;VALUE=DATE:${dateFormatted}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `jadwal-servis-${task.key}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-canvas border border-hairline rounded-md p-4 sm:p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-title-sm font-semibold text-ink font-display">Proyeksi Kalender Servis</h3>
          <p className="text-[11px] text-muted">Estimasi tanggal jatuh tempo berdasarkan ritme harianmu.</p>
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
            <span>Atur Laju</span>
          </button>
        )}
      </div>

      <div className="space-y-3">
        {projections.map((item, idx) => {
          const isOverdue = item.isOverdue;
          return (
            <div
              key={item.key}
              className={`flex items-start justify-between gap-3 ${
                idx < projections.length - 1 ? 'border-b border-hairline pb-3' : ''
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div
                  className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${
                    isOverdue
                      ? 'bg-signature-coral'
                      : item.daysRemaining <= 14
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                />
                <div>
                  <h4 className="text-sm font-semibold text-ink leading-tight">{item.name}</h4>
                  <p className="text-xs font-medium text-body mt-0.5">
                    {formatDate(item.projectedDate)}
                    <span className="text-muted font-normal ml-1.5">
                      ({item.daysRemaining <= 0 ? 'Perlu dicek segera' : `${item.daysRemaining} hari lagi`})
                    </span>
                  </p>
                  <p className="text-[11px] text-muted mt-0.5">
                    {item.wear?.isTimeDominant
                      ? `Dipicu faktor umur waktu (${item.wear?.targetDaysInterval / 30} bulan)`
                      : `Sisa ${item.wear?.remainingKm?.toLocaleString('id-ID') || 0} KM`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-shrink-0">
                {/* Export ICS to phone calendar */}
                <button
                  onClick={() => generateIcsCalendar(item)}
                  className="h-8 px-2.5 rounded border border-hairline flex items-center gap-1.5 text-xs text-muted hover:text-ink hover:bg-surface-soft transition-colors cursor-pointer font-medium"
                  title="Simpan ke Kalender HP (.ics)"
                  aria-label="Simpan ke Kalender HP"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/>
                    <line x1="16" x2="16" y1="2" y2="6"/>
                    <line x1="8" x2="8" y1="2" y2="6"/>
                    <line x1="3" x2="21" y1="10" y2="10"/>
                  </svg>
                  <span>Ingatkan</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
