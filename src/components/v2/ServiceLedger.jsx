import { useState } from 'react';

export default function ServiceLedger({ logs = [], onEditLog }) {
  const [filter, setFilter] = useState('all'); // 'all' | 'fluids' | 'general'

  const isFluids = (log) => log.category === 'fluids' || ['engine_oil', 'transmission_oil', 'coolant'].includes(log.taskId);
  const isGeneral = (log) => log.category === 'general' || log.taskId === 'general_service' || !isFluids(log);

  const filteredLogs = logs.filter(log => {
    if (filter === 'all') return true;
    if (filter === 'fluids') return isFluids(log);
    if (filter === 'general') return isGeneral(log);
    return true;
  });

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-canvas border border-hairline rounded-md p-4 sm:p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-title-sm font-semibold text-ink font-display">Buku Servis Digital</h3>
          <p className="text-[11px] text-muted">{logs.length} catatan servis tersimpan di perangkat ini</p>
        </div>
      </div>

      {/* Filter Chips */}
      {logs.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-3 border-b border-hairline no-scrollbar">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
              filter === 'all'
                ? 'bg-signature-coral text-white font-semibold'
                : 'bg-surface-soft text-muted hover:text-ink border border-hairline'
            }`}
          >
            Semua ({logs.length})
          </button>
          <button
            onClick={() => setFilter('fluids')}
            className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
              filter === 'fluids'
                ? 'bg-signature-coral text-white font-semibold'
                : 'bg-surface-soft text-muted hover:text-ink border border-hairline'
            }`}
          >
            Oli & Cairan ({logs.filter(isFluids).length})
          </button>
          <button
            onClick={() => setFilter('general')}
            className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
              filter === 'general'
                ? 'bg-signature-coral text-white font-semibold'
                : 'bg-surface-soft text-muted hover:text-ink border border-hairline'
            }`}
          >
            Servis Berkala ({logs.filter(isGeneral).length})
          </button>
        </div>
      )}

      {/* Logs List or Empty State */}
      {filteredLogs.length === 0 ? (
        <div className="text-center py-6 px-4">
          <div className="w-10 h-10 rounded-full bg-surface-soft border border-hairline flex items-center justify-center mx-auto mb-2 text-muted">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/>
              <path d="M6 6h10M6 10h10"/>
            </svg>
          </div>
          <p className="text-sm font-semibold text-ink">Belum Ada Riwayat Servis</p>
          <p className="text-xs text-muted max-w-xs mx-auto mt-1">
            Tandai selesai pada kartu komponen di atas untuk mulai mencatat riwayat pertamamu.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLogs.map((log, idx) => (
            <div 
              key={log.id} 
              className={`flex items-start justify-between gap-3 ${
                idx < filteredLogs.length - 1 ? 'border-b border-hairline pb-3' : ''
              }`}
            >
              {/* Timeline Indicator & Content */}
              <div className="flex items-start gap-2.5">
                <div className="w-2 h-2 rounded-full bg-signature-coral mt-1.5 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-semibold text-ink leading-tight">{log.taskName}</h4>
                  <p className="text-xs font-medium text-signature-coral mt-0.5">
                    {Number(log.km).toLocaleString('id-ID')} KM
                    <span className="text-muted font-normal ml-2">• {formatDate(log.date)}</span>
                  </p>
                  {(log.workshop || log.notes) && (
                    <div className="text-[11px] text-muted mt-1 space-y-0.5">
                      {log.workshop && <p>Bengkel: <span className="text-ink font-medium">{log.workshop}</span></p>}
                      {log.notes && <p>Catatan: {log.notes}</p>}
                    </div>
                  )}
                </div>
              </div>

              {/* Edit Action Trigger */}
              <button
                onClick={() => onEditLog && onEditLog(log)}
                className="w-7 h-7 rounded border border-hairline flex items-center justify-center text-muted hover:text-ink hover:bg-surface-soft transition-colors cursor-pointer flex-shrink-0"
                title="Edit Catatan Servis"
                aria-label="Edit Catatan Servis"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
