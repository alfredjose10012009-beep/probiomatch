import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { BlastHit, Strain } from '../../types/bioinformatics';
import { GlassCard } from '../../components/common/GlassCard';

const CATEGORIES: Array<BlastHit['category']> = [
  'Taxonomy',
  'Adhesion',
  'Acid/Bile',
  'Bacteriocin',
  'AMR/Virulence',
];

const BASE_COLOR: Record<string, string> = {
  A: 'bg-emerald-100 text-emerald-900',
  T: 'bg-amber-100 text-amber-900',
  G: 'bg-indigo-100 text-indigo-900',
  C: 'bg-cyan-100 text-cyan-900',
  M: 'bg-indigo-100 text-indigo-900',
  K: 'bg-teal-100 text-teal-900',
  L: 'bg-sky-100 text-sky-900',
  V: 'bg-purple-100 text-purple-900',
};

export function BlastHeatmapTrack({
  selectedHit,
  filteredHits,
  allStrains,
  allHits,
  activeStrainId,
  eValueCutoff,
  minIdentityPct,
}: {
  selectedHit: BlastHit | null;
  filteredHits: BlastHit[];
  allStrains: Strain[];
  allHits: BlastHit[];
  activeStrainId: string;
  eValueCutoff: number;
  minIdentityPct: number;
}) {
  const [hoveredCell, setHoveredCell] = useState<string | null>(null);

  const heatmapRows = allStrains.map((strain) => {
    const strainFiltered = allHits.filter(
      (h) => h.strainId === strain.id && h.eValue <= eValueCutoff && h.identityPct >= minIdentityPct,
    );
    return {
      strain,
      cells: CATEGORIES.map((cat) => {
        const matches = strainFiltered.filter((h) => h.category === cat);
        return {
          category: cat,
          maxId: matches.length ? Math.max(...matches.map((m) => m.identityPct)) : null,
          count: matches.length,
        };
      }),
    };
  });

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <GlassCard className="lg:col-span-6 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-text-primary">Alignment Track: {selectedHit?.geneSymbol}</h2>
            <span className="text-xs font-mono text-accent-primary">
              {selectedHit?.identityPct}% id • E={selectedHit?.eValue.toExponential(1)}
            </span>
          </div>
          {selectedHit && (
            <div className="rounded-xl bg-white/90 border border-indigo-100 p-3 space-y-2 overflow-x-auto">
              <div className="text-[11px] font-mono text-text-muted">Query ({selectedHit.locusTag}):</div>
              <div className="flex flex-wrap gap-0.5 font-mono text-[11px]">
                {selectedHit.querySeq.split('').map((ch, i) => (
                  <span key={i} className={`w-4 h-5 rounded flex items-center justify-center font-semibold ${BASE_COLOR[ch] ?? 'bg-slate-100 text-slate-800'}`}>{ch}</span>
                ))}
              </div>
              <div className="text-[11px] font-mono text-text-muted pt-1">Subject (Mismatch in red):</div>
              <div className="flex flex-wrap gap-0.5 font-mono text-[11px]">
                {selectedHit.subjectSeq.split('').map((ch, i) => (
                  <span key={i} className={`w-4 h-5 rounded flex items-center justify-center font-semibold ${ch !== selectedHit.querySeq[i] ? 'bg-red-500 text-white' : BASE_COLOR[ch] ?? 'bg-slate-100 text-slate-800'}`}>{ch}</span>
                ))}
              </div>
            </div>
          )}
        </GlassCard>

        <GlassCard className="lg:col-span-6 p-5">
          <h2 className="text-sm font-bold text-text-primary mb-2">Bit-Score &amp; Sequence Identity Distribution</h2>
          <div className="h-52" aria-label="BLAST hit bit-score bar chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredHits} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.14)" />
                <XAxis dataKey="geneSymbol" tick={{ fontSize: 10, fill: '#334155' }} />
                <YAxis tick={{ fontSize: 10, fill: '#334155' }} />
                <Tooltip />
                <Bar dataKey="bitScore" name="Bit Score" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                <Bar dataKey="identityPct" name="Identity %" fill="#14B8A6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-text-primary">Homology Heatmap (Strains × Trait Families)</h2>
          <span className="text-xs font-mono text-text-muted">{hoveredCell ?? 'Hover a cell to inspect peak filtered identity %'}</span>
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[640px] grid grid-cols-6 gap-1.5 text-xs">
            <div className="font-semibold text-text-muted px-2 py-1.5">Strain</div>
            {CATEGORIES.map((cat) => <div key={cat} className="font-semibold text-text-secondary text-center py-1.5">{cat}</div>)}
            {heatmapRows.map(({ strain, cells }) => (
              <div key={strain.id} className="contents">
                <div className={`px-2 py-2 rounded-lg truncate font-semibold ${strain.id === activeStrainId ? 'bg-indigo-50 text-accent-primary' : 'text-text-primary'}`}>
                  {strain.name.split(' ').slice(0, 2).join(' ')}
                </div>
                {cells.map((cell) => {
                  const bg = cell.maxId === null
                    ? 'bg-slate-100 text-slate-400'
                    : cell.category === 'AMR/Virulence' && strain.amrGenes.length > 0
                      ? 'bg-red-500 text-white'
                      : cell.maxId >= 95
                        ? 'bg-indigo-600 text-white'
                        : cell.maxId >= 80
                          ? 'bg-teal-500 text-white'
                          : 'bg-indigo-200 text-indigo-950';
                  return (
                    <div key={cell.category} onMouseEnter={() => setHoveredCell(`${strain.name} • ${cell.category}: ${cell.maxId !== null ? `${cell.maxId}% peak (${cell.count} hit)` : 'Filtered / none'}`)}
                      className={`rounded-lg py-2 text-center font-mono font-semibold cursor-default transition ${bg}`}>
                      {cell.maxId !== null ? `${cell.maxId}%` : '—'}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </GlassCard>
    </>
  );
}
