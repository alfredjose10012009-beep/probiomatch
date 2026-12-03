import { useMemo, useState } from 'react';
import { FileText, Printer } from 'lucide-react';
import { SEEDED_BLAST_HITS } from '../../data/blastHits';
import { getFoodMatrixById } from '../../data/foodMatrices';
import { CURATED_STRAINS, getStrainById } from '../../data/strains';
import { getCustomStrainBlastHits } from '../../lib/scoring/fastaParser';
import { evaluateSafety } from '../../lib/scoring/safetyEngine';
import { evaluateFullStrainProfile } from '../../lib/scoring/suitability';
import { evaluateFoodSurvival } from '../../lib/scoring/survivalModel';
import { useBioStore } from '../../store/useBioStore';
import { GlassCard } from '../../components/common/GlassCard';
import { ReportChartsPanel } from './ReportChartsPanel';

export function ReportTab() {
  const { user, activeStrainId, activeFoodId, foodSimParams, gutSimParams, settings, customStrains, addRunLog } = useBioStore();
  const [researcherNotes, setResearcherNotes] = useState(
    'In-silico pre-screening summary prepared for wet-lab prioritization. Verify all sequence homologies, PDB template structures, and antibiotic MIC breakpoints experimentally prior to formulation.',
  );

  const strain = getStrainById(activeStrainId, customStrains);
  const foodMatrix = getFoodMatrixById(activeFoodId);
  const profile = evaluateFullStrainProfile(strain, foodMatrix, foodSimParams, gutSimParams, settings.weights);
  const survival = evaluateFoodSurvival(strain, foodMatrix, foodSimParams.ph, foodSimParams.tempC, foodSimParams.shelfDays);
  const safety = evaluateSafety(strain);

  const comparatorStrains = useMemo(() => {
    const others = CURATED_STRAINS.filter((s) => s.id !== strain.id).slice(0, 2);
    return [strain, ...others].map((s) => evaluateFullStrainProfile(s, foodMatrix, foodSimParams, gutSimParams, settings.weights));
  }, [strain, foodMatrix, foodSimParams, gutSimParams, settings.weights]);

  const radarData = ['Acid', 'Bile', 'Adhesion', 'Matrix', 'Safety'].map((axis) => {
    const row: Record<string, string | number> = { axis };
    comparatorStrains.forEach((p) => {
      row[p.strain.id] = axis === 'Acid' ? p.acidSurvival : axis === 'Bile' ? p.bileTolerance : axis === 'Adhesion' ? p.mucusAdhesion : axis === 'Matrix' ? p.foodMatrixFit : p.effectiveGeneticSafety;
    });
    return row;
  });

  const blastHits = useMemo(() => {
    const all = [...SEEDED_BLAST_HITS, ...customStrains.flatMap((c) => getCustomStrainBlastHits(c))];
    return all.filter((h) => h.strainId === strain.id && h.eValue <= settings.blastEValueCutoff && h.identityPct >= settings.minIdentityPct);
  }, [strain.id, customStrains, settings.blastEValueCutoff, settings.minIdentityPct]);

  const handlePrint = () => {
    addRunLog({
      durationMs: 120,
      strainId: strain.id,
      strainName: strain.name,
      foodMatrixId: foodMatrix.id,
      actionType: 'REPORT_EXPORT',
      resultSummary: `Printed / Exported A4 Dossier (Overall Fit ${profile.overallFit}/100, ${safety.status})`,
      overallFit: profile.overallFit,
      safetyStatus: safety.status,
    });
    window.print();
  };

  return (
    <div className="space-y-5">
      <GlassCard className="print-hide p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-text-primary flex items-center gap-2"><FileText className="h-4 w-4 text-accent-primary" /> 09 Publication-Grade Evaluation Report</h1>
          <p className="text-xs text-text-muted">Print-ready A4 dossier containing fixed-size SVG charts, BLAST summary, safety matrix, and wet-lab checklist.</p>
        </div>
        <button type="button" onClick={handlePrint} className="iridescent-cta inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold">
          <Printer className="h-4 w-4" /> Print / Export PDF
        </button>
      </GlassCard>

      <GlassCard className="p-6 sm:p-8 space-y-6 bg-white/95">
        <div className="border-b border-indigo-200 pb-4 flex flex-wrap justify-between gap-4 print-avoid-break">
          <div>
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-accent-primary">ProBioMatch In-Silico Pre-Screening Dossier</p>
            <h2 className="text-xl font-bold text-text-primary mt-1">{strain.name}{strain.isSyntheticDemo ? ' (Synthetic demo strain)' : ''}</h2>
            <p className="text-xs text-text-muted mt-0.5">{strain.taxonomy} • Accession: <span className="font-mono">{strain.accession}</span>{strain.accessionVerifyNote ? ` (${strain.accessionVerifyNote})` : ''}</p>
          </div>
          <div className="text-right text-xs">
            <p className="font-semibold text-text-primary">Researcher: {user?.displayName ?? 'Demo Researcher'}</p>
            <p className="text-text-muted">{user?.institution ?? 'Research Lab'}</p>
            <p className="font-mono text-text-muted mt-1">{new Date().toISOString().slice(0, 10)} • Matrix: {foodMatrix.name}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 print-avoid-break">
          <div className="rounded-xl border border-indigo-100 p-3"><span className="text-[11px] text-text-muted block">Overall Fit</span><strong className="text-xl font-mono text-accent-primary">{profile.overallFit}/100</strong></div>
          <div className="rounded-xl border border-indigo-100 p-3"><span className="text-[11px] text-text-muted block">Food Matrix Survival</span><strong className="text-xl font-mono text-text-primary">{survival.finalLogCfu.toFixed(2)} Log10</strong></div>
          <div className="rounded-xl border border-indigo-100 p-3"><span className="text-[11px] text-text-muted block">Gut Viability</span><strong className="text-xl font-mono text-accent-safe">{profile.gutViabilityPct}%</strong></div>
          <div className="rounded-xl border border-indigo-100 p-3"><span className="text-[11px] text-text-muted block">FAO/WHO Safety</span><strong className={`text-xl font-mono ${safety.status === 'SAFE' ? 'text-accent-safe' : 'text-accent-flag'}`}>{safety.status}</strong></div>
        </div>

        <ReportChartsPanel foodName={foodMatrix.name} foodPh={foodSimParams.ph} curve={survival.curve} comparatorStrains={comparatorStrains} radarData={radarData} />

        <div className="print-avoid-break">
          <h3 className="text-sm font-bold text-text-primary mb-2">Filtered BLAST Homology Summary (E ≤ {settings.blastEValueCutoff.toExponential(0)}, Id ≥ {settings.minIdentityPct}%)</h3>
          <table className="w-full text-left text-xs border-collapse border border-indigo-100">
            <thead className="bg-indigo-50/70"><tr><th scope="col" className="p-2 border border-indigo-100">Gene</th><th scope="col" className="p-2 border border-indigo-100">Category</th><th scope="col" className="p-2 border border-indigo-100">Identity</th><th scope="col" className="p-2 border border-indigo-100">E-value</th><th scope="col" className="p-2 border border-indigo-100">Bit Score</th></tr></thead>
            <tbody>{blastHits.map((hit) => <tr key={hit.id}><td className="p-2 border border-indigo-100 font-semibold">{hit.geneSymbol}</td><td className="p-2 border border-indigo-100">{hit.category}</td><td className="p-2 border border-indigo-100 font-mono">{hit.identityPct}%</td><td className="p-2 border border-indigo-100 font-mono">{hit.eValue.toExponential(1)}</td><td className="p-2 border border-indigo-100 font-mono">{hit.bitScore}</td></tr>)}</tbody>
          </table>
        </div>

        <div className="print-avoid-break">
          <h3 className="text-sm font-bold text-text-primary mb-2">Safety Audit &amp; Antibiotic Susceptibility Matrix</h3>
          <table className="w-full text-left text-xs border-collapse border border-indigo-100">
            <thead className="bg-indigo-50/70"><tr><th scope="col" className="p-2 border border-indigo-100">Antibiotic</th><th scope="col" className="p-2 border border-indigo-100">Status</th><th scope="col" className="p-2 border border-indigo-100">Genetic Basis</th></tr></thead>
            <tbody>{safety.antibioticMatrix.map((row) => <tr key={row.antibiotic}><td className="p-2 border border-indigo-100 font-semibold">{row.antibiotic}</td><td className="p-2 border border-indigo-100">{row.status}</td><td className="p-2 border border-indigo-100">{row.geneticBasis}</td></tr>)}</tbody>
          </table>
        </div>

        <div className="print-avoid-break">
          <h3 className="text-sm font-bold text-text-primary mb-2">Mandatory Wet-Lab Checklist</h3>
          <ul className="space-y-1.5 text-xs text-text-secondary">{safety.checklist.map((item, i) => <li key={item.id} className="rounded-lg border border-indigo-100 p-2.5"><strong>{i + 1}. {item.step}:</strong> {item.rationale}</li>)}</ul>
        </div>

        <div className="print-avoid-break">
          <label htmlFor="report-notes" className="block text-sm font-bold text-text-primary mb-1.5">Researcher Notes</label>
          <textarea id="report-notes" rows={3} value={researcherNotes} onChange={(e) => setResearcherNotes(e.target.value)} className="w-full rounded-xl border border-indigo-200 bg-white p-3 text-xs text-text-primary" />
        </div>

        <div className="rounded-xl bg-amber-50/90 border border-amber-200 p-3.5 text-[11px] text-text-primary space-y-1 print-avoid-break">
          <p><strong>Data Honesty Notice:</strong> Illustrative demo data — verify all sequences, accession IDs, reference template structures, and safety markers against live NCBI, UniProt, CARD, and VFDB databases prior to laboratory or publication use.</p>
          <p><strong>Scientific Scope:</strong> Not medical advice / no clinical or therapeutic health claims.</p>
        </div>
      </GlassCard>
    </div>
  );
}
