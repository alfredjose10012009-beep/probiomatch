import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { evaluateSafety } from '../../lib/scoring/safetyEngine';
import type { Strain } from '../../types/bioinformatics';
import { GlassCard } from '../../components/common/GlassCard';

interface StrainListPanelProps {
  strains: Strain[];
  activeStrainId: string;
  onSelect: (id: string) => void;
}

export function StrainListPanel({ strains, activeStrainId, onSelect }: StrainListPanelProps) {
  return (
    <GlassCard className="lg:col-span-5 p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-text-primary">02 Strain Library</h1>
        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-accent-primary border border-indigo-200/70">
          {strains.length} Strains (Illustrative)
        </span>
      </div>

      <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
        {strains.map((strain) => {
          const safety = evaluateSafety(strain);
          const selected = strain.id === activeStrainId;
          return (
            <button
              key={strain.id}
              type="button"
              onClick={() => onSelect(strain.id)}
              className={`w-full text-left rounded-2xl border p-3.5 transition ${
                selected ? 'border-indigo-500 bg-indigo-50/70 shadow-sm' : 'border-indigo-100 bg-white/85 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-text-primary">{strain.name}</p>
                  <p className="text-[11px] text-text-muted mt-0.5">{strain.taxonomy}</p>
                </div>
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                  safety.status === 'SAFE' ? 'bg-emerald-50 text-accent-safe border border-emerald-200' : 'bg-red-50 text-accent-flag border border-red-200'
                }`}>
                  {safety.status === 'SAFE' ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                  {safety.status}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                <span className="rounded-md bg-white px-2 py-0.5 border border-indigo-100 text-text-secondary">{strain.accession}</span>
                {strain.accessionVerifyNote && <span className="rounded-md bg-amber-50 px-2 py-0.5 border border-amber-200 text-accent-warn font-sans font-semibold">{strain.accessionVerifyNote}</span>}
                {strain.isSyntheticDemo && <span className="rounded-md bg-red-50 px-2 py-0.5 border border-red-200 text-accent-flag font-sans font-semibold">Synthetic demo strain</span>}
                {strain.isCustomSequence && <span className="rounded-md bg-teal-50 px-2 py-0.5 border border-teal-200 text-teal-800 font-sans font-semibold">Simulated result — not real analysis</span>}
                {strain.organismType === 'yeast' && <span className="rounded-md bg-purple-50 px-2 py-0.5 border border-purple-200 text-purple-800 font-sans font-semibold">Eukaryotic Yeast (18S rRNA / ITS)</span>}
              </div>
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
}
