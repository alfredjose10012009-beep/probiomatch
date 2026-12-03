import { Clock, Download } from 'lucide-react';
import { useBioStore } from '../../store/useBioStore';
import { GlassCard } from '../../components/common/GlassCard';
import { EmptyState } from '../../components/common/StateViews';

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function TimeLogTab() {
  const runLogs = useBioStore((s) => s.runLogs);

  const exportCsv = () => {
    const header = [
      'id',
      'timestamp',
      'durationMs',
      'actionType',
      'strainName',
      'foodMatrixId',
      'overallFit',
      'safetyStatus',
      'resultSummary',
    ].join(',');
    const rows = runLogs.map((log) =>
      [
        log.id,
        log.timestamp,
        log.durationMs,
        log.actionType,
        log.strainName,
        log.foodMatrixId,
        log.overallFit,
        log.safetyStatus,
        log.resultSummary,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
    triggerDownload('probiomatch-time-log.csv', [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
  };

  const exportJson = () => {
    triggerDownload(
      'probiomatch-time-log.json',
      JSON.stringify(runLogs, null, 2),
      'application/json;charset=utf-8',
    );
  };

  return (
    <div className="space-y-5">
      <GlassCard className="p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-text-primary flex items-center gap-2">
            <Clock className="h-4 w-4 text-accent-primary" />
            10 Session Audit &amp; Time Log
          </h1>
          <p className="text-xs text-text-muted">
            Deterministic audit trail recording pipeline runs, FASTA scans, pH simulations, and report exports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={runLogs.length === 0}
            onClick={exportCsv}
            className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-text-primary hover:bg-white disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            disabled={runLogs.length === 0}
            onClick={exportJson}
            className="iridescent-cta inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
        </div>
      </GlassCard>

      {runLogs.length === 0 ? (
        <EmptyState
          title="No audit events logged yet"
          description="Run the screening pipeline, scan a FASTA sequence, or log a pH simulation to populate this audit table."
        />
      ) : (
        <GlassCard className="p-5 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-indigo-100 text-text-muted">
                <th className="py-2 pr-3">Timestamp</th>
                <th className="py-2 pr-3">Action</th>
                <th className="py-2 pr-3">Strain</th>
                <th className="py-2 pr-3">Matrix</th>
                <th className="py-2 pr-3">Fit</th>
                <th className="py-2 pr-3">Safety</th>
                <th className="py-2 pr-3">Duration</th>
                <th className="py-2">Summary</th>
              </tr>
            </thead>
            <tbody>
              {runLogs.map((log) => (
                <tr key={log.id} className="border-b border-indigo-50 hover:bg-indigo-50/40">
                  <td className="py-2.5 pr-3 font-mono whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-2.5 pr-3 font-mono font-semibold text-accent-primary">
                    {log.actionType}
                  </td>
                  <td className="py-2.5 pr-3 font-semibold text-text-primary">{log.strainName}</td>
                  <td className="py-2.5 pr-3 uppercase font-mono">{log.foodMatrixId}</td>
                  <td className="py-2.5 pr-3 font-mono font-bold">{log.overallFit}</td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        log.safetyStatus === 'SAFE'
                          ? 'bg-emerald-50 text-accent-safe border border-emerald-200'
                          : 'bg-red-50 text-accent-flag border border-red-200'
                      }`}
                    >
                      {log.safetyStatus}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 font-mono">{log.durationMs} ms</td>
                  <td className="py-2.5 text-text-secondary">{log.resultSummary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      )}
    </div>
  );
}
