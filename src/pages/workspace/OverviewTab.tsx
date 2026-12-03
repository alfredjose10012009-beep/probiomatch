import { useEffect, useState } from 'react';
import { ArrowRight, Database, FolderCheck, Play } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { FOOD_MATRICES, getFoodMatrixById } from '../../data/foodMatrices';
import { CURATED_STRAINS, getStrainById } from '../../data/strains';
import { evaluateFullStrainProfile } from '../../lib/scoring/suitability';
import { useBioStore } from '../../store/useBioStore';
import { GlassCard } from '../../components/common/GlassCard';
import { OverviewKpis } from './OverviewWidgets';

const SYNC_CHIPS = ['NCBI RefSeq', 'UniProtKB', 'CARD AMR', 'VFDB Virulence'];

export function OverviewTab() {
  const {
    user, activeStrainId, activeFoodId, foodSimParams, gutSimParams,
    settings, projects, runLogs, customStrains, setActiveStrain, setActiveFood, addRunLog,
  } = useBioStore();

  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);

  const allStrains = [...customStrains, ...CURATED_STRAINS];
  const activeStrain = getStrainById(activeStrainId, customStrains);
  const activeFood = getFoodMatrixById(activeFoodId);
  const profile = evaluateFullStrainProfile(activeStrain, activeFood, foodSimParams, gutSimParams, settings.weights);

  const batchScores = allStrains.map((strain) => {
    const res = evaluateFullStrainProfile(strain, activeFood, foodSimParams, gutSimParams, settings.weights);
    return {
      id: strain.id,
      shortName: strain.name.split(' ').slice(-2).join(' '),
      overallFit: res.overallFit,
      flagged: res.safety.status === 'FLAGGED',
    };
  });

  const sparklineData = [...runLogs].slice(0, 7).reverse().map((log, idx) => ({ idx: idx + 1, fit: log.overallFit }));

  useEffect(() => {
    if (!running) return;
    setProgress(15);
    const t1 = window.setTimeout(() => setProgress(58), 220);
    const t2 = window.setTimeout(() => setProgress(100), 520);
    const t3 = window.setTimeout(() => {
      const s = useBioStore.getState();
      const latest = evaluateFullStrainProfile(
        getStrainById(s.activeStrainId, s.customStrains),
        getFoodMatrixById(s.activeFoodId),
        s.foodSimParams,
        s.gutSimParams,
        s.settings.weights,
      );
      addRunLog({
        durationMs: 540,
        strainId: latest.strain.id,
        strainName: latest.strain.name,
        foodMatrixId: s.activeFoodId,
        actionType: 'PIPELINE_RUN',
        resultSummary: `Full 4-stage pipeline: Fit ${latest.overallFit}/100, Gut ${latest.gutViabilityPct}%, ${latest.safety.status}`,
        overallFit: latest.overallFit,
        safetyStatus: latest.safety.status,
      });
      setRunning(false);
    }, 760);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); window.clearTimeout(t3); };
  }, [running, addRunLog]);

  return (
    <div className="space-y-5">
      <GlassCard className="p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-text-primary">
            Welcome back, {user?.displayName ?? 'Researcher'} • In-Silico Screening Command Center
          </h1>
          <p className="text-xs text-text-muted mt-1">
            Active candidate: <span className="font-semibold text-text-primary">{activeStrain.name}</span> in <span className="font-semibold text-text-primary">{activeFood.name}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {SYNC_CHIPS.map((name) => (
            <span key={name} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50/90 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-accent-safe">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {name} <span className="text-[10px] text-emerald-700/80 font-normal">• Simulated Local Sync</span>
            </span>
          ))}
        </div>
      </GlassCard>

      <OverviewKpis
        profile={profile}
        gastricPh={gutSimParams.gastricPh}
        bilePct={gutSimParams.bilePct}
        foodPh={foodSimParams.ph}
        shelfDays={foodSimParams.shelfDays}
        sparklineData={sparklineData}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <GlassCard className="lg:col-span-5 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
              <Database className="h-4 w-4 text-accent-primary" /> Quick-Launch Screening Pipeline
            </h2>
            <label className="block text-xs font-semibold text-text-secondary">
              Candidate Strain
              <select value={activeStrain.id} onChange={(e) => setActiveStrain(e.target.value)} className="mt-1 w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs text-text-primary">
                {allStrains.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}{s.isSyntheticDemo ? ' (Synthetic demo strain)' : ''}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-semibold text-text-secondary">
              Target Food Matrix
              <select value={activeFood.id} onChange={(e) => setActiveFood(e.target.value as typeof activeFood.id)} className="mt-1 w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs text-text-primary">
                {FOOD_MATRICES.map((f) => <option key={f.id} value={f.id}>{f.name} (Default pH {f.defaultPh})</option>)}
              </select>
            </label>
          </div>
          <div className="space-y-2.5">
            {running && (
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-mono text-accent-primary"><span>Executing ORF → BLAST → Kinetics → CARD/VFDB...</span><span>{progress}%</span></div>
                <div className="h-2 rounded-full bg-indigo-100 overflow-hidden"><div className="h-full bg-gradient-to-r from-indigo-600 to-teal-500 transition-all duration-300" style={{ width: `${progress}%` }} /></div>
              </div>
            )}
            <button type="button" disabled={running} onClick={() => setRunning(true)} className="w-full iridescent-cta inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold disabled:opacity-70">
              <Play className="h-4 w-4" /><span>{running ? 'Running Pipeline...' : 'Execute Full Pipeline'}</span><ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-7 p-5">
          <h2 className="text-base font-bold text-text-primary">Batch Suitability Scores — {activeFood.name}</h2>
          <p className="text-xs text-text-muted mb-3">OverallFit (0–100) computed live under current weights and pH {foodSimParams.ph.toFixed(1)}</p>
          <div className="h-60" aria-label="Batch overall fit bar chart across all strains">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={batchScores} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.14)" />
                <XAxis dataKey="shortName" tick={{ fontSize: 11, fill: '#334155' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#334155' }} />
                <Tooltip />
                <Bar dataKey="overallFit" radius={[8, 8, 0, 0]} name="Overall Fit">
                  {batchScores.map((entry) => (
                    <Cell key={entry.id} fill={entry.flagged ? '#DC2626' : entry.id === activeStrain.id ? '#4F46E5' : '#14B8A6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-text-primary flex items-center gap-2"><FolderCheck className="h-4 w-4 text-accent-primary" /> Saved Screening Projects</h2>
          <span className="text-xs font-mono text-text-muted">{projects.length} saved</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {projects.map((proj) => (
            <div key={proj.id} className="rounded-xl border border-indigo-100 bg-white/80 p-3.5 flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-text-primary">{proj.name}</p>
                <p className="text-xs text-text-secondary mt-0.5">{proj.researcherNote}</p>
                <p className="text-[11px] font-mono text-text-muted mt-1">Matrix: {proj.foodMatrixId.toUpperCase()} • {new Date(proj.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="text-right shrink-0">
                <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${proj.safetyStatus === 'SAFE' ? 'bg-emerald-50 text-accent-safe border border-emerald-200' : 'bg-red-50 text-accent-flag border border-red-200'}`}>{proj.safetyStatus}</span>
                <p className="mt-1 text-sm font-bold font-mono text-accent-primary">{proj.overallFit}/100</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
