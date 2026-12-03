import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { SEEDED_BLAST_HITS } from '../../data/blastHits';
import { CURATED_STRAINS, getStrainById } from '../../data/strains';
import { getCustomStrainBlastHits } from '../../lib/scoring/fastaParser';
import { useBioStore } from '../../store/useBioStore';
import { GlassCard } from '../../components/common/GlassCard';
import { EmptyState } from '../../components/common/StateViews';
import { BlastHeatmapTrack } from './BlastHeatmapTrack';

export function BlastMinerTab() {
  const { activeStrainId, customStrains, settings } = useBioStore();
  const [scopeAll, setScopeAll] = useState(false);
  const [selectedHitId, setSelectedHitId] = useState<string>('');

  const allStrains = [...customStrains, ...CURATED_STRAINS];
  const activeStrain = getStrainById(activeStrainId, customStrains);

  const allHits = useMemo(() => {
    const customHits = customStrains.flatMap((cs) => getCustomStrainBlastHits(cs));
    return [...SEEDED_BLAST_HITS, ...customHits];
  }, [customStrains]);

  const filteredHits = useMemo(
    () =>
      allHits.filter(
        (hit) =>
          (scopeAll || hit.strainId === activeStrain.id) &&
          hit.eValue <= settings.blastEValueCutoff &&
          hit.identityPct >= settings.minIdentityPct,
      ),
    [allHits, scopeAll, activeStrain.id, settings.blastEValueCutoff, settings.minIdentityPct],
  );

  const selectedHit = filteredHits.find((h) => h.id === selectedHitId) ?? filteredHits[0] ?? null;

  return (
    <div className="space-y-5">
      <GlassCard className="p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-text-primary flex items-center gap-2">
            <Search className="h-4 w-4 text-accent-primary" /> 04 BLAST &amp; Homology Miner
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            Live Settings Filter: E-value ≤ {settings.blastEValueCutoff.toExponential(0)} • Min Identity ≥ {settings.minIdentityPct}% (Illustrative demo alignments)
          </p>
        </div>
        <div className="inline-flex rounded-full bg-indigo-50 p-1 border border-indigo-100">
          <button type="button" onClick={() => setScopeAll(false)} className={`rounded-full px-3 py-1 text-xs font-semibold transition ${!scopeAll ? 'bg-white text-accent-primary shadow-sm' : 'text-text-secondary'}`}>Active Strain Only</button>
          <button type="button" onClick={() => setScopeAll(true)} className={`rounded-full px-3 py-1 text-xs font-semibold transition ${scopeAll ? 'bg-white text-accent-primary shadow-sm' : 'text-text-secondary'}`}>All Strains ({allStrains.length})</button>
        </div>
      </GlassCard>

      {filteredHits.length === 0 ? (
        <EmptyState
          title="No BLAST alignments match current Settings thresholds"
          description={`Adjust E-value cutoff (${settings.blastEValueCutoff.toExponential(0)}) or Minimum Identity (${settings.minIdentityPct}%) in Settings, or toggle "All Strains".`}
        />
      ) : (
        <>
          <BlastHeatmapTrack
            selectedHit={selectedHit}
            filteredHits={filteredHits}
            allStrains={allStrains}
            allHits={allHits}
            activeStrainId={activeStrain.id}
            eValueCutoff={settings.blastEValueCutoff}
            minIdentityPct={settings.minIdentityPct}
          />
          <GlassCard className="p-5 overflow-x-auto">
            <h2 className="text-sm font-bold text-text-primary mb-3">Filtered Alignment Hits ({filteredHits.length})</h2>
            <table className="w-full text-left text-xs border-collapse">
              <caption className="sr-only">Filtered BLAST alignment hits</caption>
              <thead>
                <tr className="border-b border-indigo-100 text-text-muted">
                  <th scope="col" className="py-2 pr-3">Gene</th>
                  <th scope="col" className="py-2 pr-3">Category</th>
                  <th scope="col" className="py-2 pr-3">Locus Tag</th>
                  <th scope="col" className="py-2 pr-3">Identity %</th>
                  <th scope="col" className="py-2 pr-3">E-Value</th>
                  <th scope="col" className="py-2 pr-3">Bit Score</th>
                  <th scope="col" className="py-2">Len</th>
                </tr>
              </thead>
              <tbody>
                {filteredHits.map((hit) => (
                  <tr key={hit.id} onClick={() => setSelectedHitId(hit.id)} className={`border-b border-indigo-50 cursor-pointer transition ${selectedHit?.id === hit.id ? 'bg-indigo-50/80' : 'hover:bg-indigo-50/40'}`}>
                    <td className="py-2 pr-3 font-bold text-text-primary">{hit.geneSymbol}</td>
                    <td className="py-2 pr-3">{hit.category}</td>
                    <td className="py-2 pr-3 font-mono">{hit.locusTag}</td>
                    <td className="py-2 pr-3 font-mono font-semibold text-accent-primary">{hit.identityPct}%</td>
                    <td className="py-2 pr-3 font-mono">{hit.eValue.toExponential(1)}</td>
                    <td className="py-2 pr-3 font-mono">{hit.bitScore}</td>
                    <td className="py-2 font-mono">{hit.alignmentLength}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GlassCard>
        </>
      )}
    </div>
  );
}
