import { useState } from 'react';
import { CheckCircle2, Dna, FileCode2, Search } from 'lucide-react';
import { ACCESSION_RECORDS } from '../../data/accessions';
import { CURATED_STRAINS, getStrainById } from '../../data/strains';
import { scanFastaOrAccession } from '../../lib/scoring/fastaParser';
import { evaluateSafety } from '../../lib/scoring/safetyEngine';
import { useBioStore } from '../../store/useBioStore';
import type { FastaScanResult } from '../../types/bioinformatics';
import { GlassCard } from '../../components/common/GlassCard';
import { ErrorState } from '../../components/common/StateViews';
import { StrainListPanel } from './StrainListPanel';

const SAMPLE_FASTA = `>demo_probiotic_candidate_orf1
ATGGCTAGCAAAGGTCCGGATTTGAAAGCCGTGACCGGCTACATCCTGGACCATGCCCTGAGCAAGCTGGCCGGCAATACCCTGACCATCGAAGTGGAAGGCGATGCCGCCCTGACC`;

export function StrainFastaTab() {
  const { activeStrainId, activeFoodId, customStrains, setActiveStrain, addCustomStrain, addRunLog } = useBioStore();
  const [mode, setMode] = useState<'accession' | 'sequence'>('sequence');
  const [inputValue, setInputValue] = useState(SAMPLE_FASTA);
  const [scanResult, setScanResult] = useState<FastaScanResult | null>(null);

  const allStrains = [...customStrains, ...CURATED_STRAINS];
  const activeStrain = getStrainById(activeStrainId, customStrains);

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    const res = scanFastaOrAccession(inputValue, mode);
    setScanResult(res);
    if (res.valid && res.strain) {
      if (res.strain.isCustomSequence) addCustomStrain(res.strain);
      else setActiveStrain(res.strain.id);
      const safety = evaluateSafety(res.strain);
      addRunLog({
        durationMs: 310,
        strainId: res.strain.id,
        strainName: res.strain.name,
        foodMatrixId: activeFoodId,
        actionType: 'FASTA_SCAN',
        resultSummary:
          mode === 'accession'
            ? `Accession lookup ${res.strain.accession} → ${res.strain.name}`
            : `Custom ${res.sequenceType} FASTA scan (${res.length} bp/aa, GC ${res.gcPct}%, ${res.orfCount} ORFs)`,
        overallFit: Math.round(
          (res.strain.baseScores.acidSurvival + res.strain.baseScores.bileTolerance +
            res.strain.baseScores.mucusAdhesion + res.strain.baseScores.geneticSafety) / 4,
        ),
        safetyStatus: safety.status,
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <StrainListPanel strains={allStrains} activeStrainId={activeStrain.id} onSelect={setActiveStrain} />

      <div className="lg:col-span-7 space-y-5">
        <GlassCard className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-text-primary">Custom FASTA &amp; Accession Scanner</h2>
              <p className="text-xs text-text-muted">ORF Prediction → BLAST Alignment → CARD/VFDB Safety Scan</p>
            </div>
            <div className="inline-flex rounded-full bg-indigo-50 p-1 border border-indigo-100">
              {(['sequence', 'accession'] as const).map((m) => (
                <button key={m} type="button" onClick={() => { setMode(m); setInputValue(m === 'sequence' ? SAMPLE_FASTA : 'NC_013198'); setScanResult(null); }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${mode === m ? 'bg-white text-accent-primary shadow-sm' : 'text-text-secondary'}`}>
                  {m === 'sequence' ? 'FASTA Sequence' : 'Accession Lookup'}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleScan} className="space-y-3">
            {mode === 'accession' ? (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} placeholder="e.g. NC_013198, GCA_001298375" className="flex-1 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm font-mono" />
                  <button type="submit" className="iridescent-cta rounded-xl px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"><Search className="h-3.5 w-3.5" /> Lookup</button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ACCESSION_RECORDS.map((rec) => (
                    <button key={rec.accession} type="button" onClick={() => setInputValue(rec.accession)} className="rounded-full bg-indigo-50/80 hover:bg-indigo-100 border border-indigo-200/70 px-2.5 py-0.5 text-[11px] font-mono text-accent-primary">{rec.accession}</button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <textarea rows={5} value={inputValue} onChange={(e) => setInputValue(e.target.value)} placeholder=">strain_header&#10;ATGGCTAGC..." className="w-full rounded-xl border border-indigo-200 bg-white px-3 py-2.5 text-xs font-mono" />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-text-muted">Accepts DNA (ATGCN) or protein IUPAC sequences (min 30 residues).</span>
                  <button type="submit" className="iridescent-cta rounded-xl px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"><FileCode2 className="h-3.5 w-3.5" /> Scan Sequence</button>
                </div>
              </div>
            )}
          </form>

          {scanResult && !scanResult.valid && scanResult.error && <ErrorState message={scanResult.error} onRetry={() => setScanResult(null)} />}

          {scanResult && scanResult.valid && scanResult.strain && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2 text-sm font-bold text-accent-safe">
                <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Active Strain Updated: {scanResult.strain.name}</span>
                {scanResult.strain.isCustomSequence && <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-accent-warn border border-amber-200">Simulated result — not real analysis</span>}
              </div>
              {scanResult.mode === 'sequence' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono text-xs">
                  <div className="rounded-xl bg-white/90 p-2 border border-emerald-100"><span className="text-[10px] text-text-muted block">Type</span><strong>{scanResult.sequenceType}</strong></div>
                  <div className="rounded-xl bg-white/90 p-2 border border-emerald-100"><span className="text-[10px] text-text-muted block">Length</span><strong>{scanResult.length}</strong></div>
                  <div className="rounded-xl bg-white/90 p-2 border border-emerald-100"><span className="text-[10px] text-text-muted block">GC Content</span><strong>{scanResult.gcPct}%</strong></div>
                  <div className="rounded-xl bg-white/90 p-2 border border-emerald-100"><span className="text-[10px] text-text-muted block">Predicted ORFs</span><strong>{scanResult.orfCount}</strong></div>
                </div>
              )}
            </div>
          )}
        </GlassCard>

        <GlassCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-text-primary flex items-center gap-2"><Dna className="h-4 w-4 text-accent-primary" /> Curated Functional Loci — {activeStrain.name}</h3>
            <span className="text-xs font-mono text-text-muted">{activeStrain.accession}</span>
          </div>
          <p className="text-xs text-text-secondary">{activeStrain.summary}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeStrain.loci.map((locus) => (
              <div key={locus.id} className={`rounded-xl border p-3 ${locus.applicable ? 'border-indigo-100 bg-white/90' : 'border-slate-200 bg-slate-50/80 opacity-85'}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-text-primary">{locus.label}</span>
                  {locus.applicable ? (
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-mono font-semibold text-accent-primary">{locus.identityPct !== null ? `${locus.identityPct}% id` : locus.category}</span>
                  ) : (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-accent-warn border border-amber-200">Not applicable (Eukaryotic yeast)</span>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-text-secondary">{locus.description}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
