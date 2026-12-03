import { Activity } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getFoodMatrixById } from '../../data/foodMatrices';
import { getStrainById } from '../../data/strains';
import { evaluateGutTransit } from '../../lib/scoring/gutTransit';
import { evaluateFoodSurvival } from '../../lib/scoring/survivalModel';
import { useBioStore } from '../../store/useBioStore';
import { GlassCard } from '../../components/common/GlassCard';

export function GutKineticsTab() {
  const { activeStrainId, activeFoodId, foodSimParams, gutSimParams, customStrains, setGutSimParams } = useBioStore();
  const strain = getStrainById(activeStrainId, customStrains);
  const foodMatrix = getFoodMatrixById(activeFoodId);
  const foodEval = evaluateFoodSurvival(strain, foodMatrix, foodSimParams.ph, foodSimParams.tempC, foodSimParams.shelfDays);
  const gut = evaluateGutTransit(strain, foodEval.finalLogCfu, gutSimParams.gastricPh, gutSimParams.bilePct);

  const scfaChartData = [
    { metabolite: 'Lactate (mM)', value: gut.scfa.lactateMm },
    { metabolite: 'Acetate (mM)', value: gut.scfa.acetateMm },
    { metabolite: 'Butyrate (mM)', value: gut.scfa.butyrateMm },
  ];

  return (
    <div className="space-y-5">
      <GlassCard className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-5 space-y-3">
          <h1 className="text-lg font-bold text-text-primary flex items-center gap-2"><Activity className="h-4 w-4 text-accent-primary" /> 05 Host-Gut Kinetics &amp; SCFA Simulator</h1>
          <p className="text-xs text-text-muted">Sequential 3-phase gastrointestinal survival starting from food-matrix exit dose <span className="font-mono font-semibold text-text-primary">N_in = {foodEval.finalLogCfu.toFixed(2)} Log10 CFU/mL</span>.</p>
          <label className="block text-xs font-semibold text-text-secondary">
            <div className="flex justify-between mb-1"><span>Fasted Gastric pH (2h)</span><span className="font-mono text-accent-primary">pH {gutSimParams.gastricPh.toFixed(1)}</span></div>
            <input type="range" min={2.0} max={3.0} step={0.1} value={gutSimParams.gastricPh} onChange={(e) => setGutSimParams({ gastricPh: Number(e.target.value) })} className="w-full accent-indigo-600" />
          </label>
          <label className="block text-xs font-semibold text-text-secondary">
            <div className="flex justify-between mb-1"><span>Duodenal Bile Salt (4h)</span><span className="font-mono text-accent-primary">{gutSimParams.bilePct.toFixed(2)}% oxgall</span></div>
            <input type="range" min={0.1} max={0.5} step={0.05} value={gutSimParams.bilePct} onChange={(e) => setGutSimParams({ bilePct: Number(e.target.value) })} className="w-full accent-indigo-600" />
          </label>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white/90 border border-indigo-100 p-4"><span className="text-xs text-text-muted">Colonic Delivery</span><p className="mt-1 text-2xl font-bold font-mono text-text-primary">{gut.nColon.toFixed(2)}</p><span className="text-[11px] font-mono text-text-muted">Log10 CFU/mL</span></div>
          <div className="rounded-2xl bg-white/90 border border-indigo-100 p-4"><span className="text-xs text-text-muted">Gut Viability Index</span><p className="mt-1 text-2xl font-bold font-mono text-accent-safe">{gut.gutViabilityPct}%</p><span className="text-[11px] text-text-muted">Log-to-linear survival</span></div>
          <div className="rounded-2xl bg-white/90 border border-indigo-100 p-4">
            <span className="text-xs text-text-muted">Barrier Integrity (TEER)</span>
            <p className="mt-1 text-2xl font-bold font-mono text-accent-primary">{gut.barrierIntegrityPct}%</p>
            <div className="mt-2 h-2 rounded-full bg-indigo-100 overflow-hidden"><div className="h-full bg-gradient-to-r from-indigo-500 to-teal-500 transition-all" style={{ width: `${gut.barrierIntegrityPct}%` }} /></div>
          </div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GlassCard className="p-5">
          <h2 className="text-sm font-bold text-text-primary mb-2">3-Phase Gastrointestinal Transit Curve (Log10 CFU/mL)</h2>
          <div className="h-60" aria-label="3-phase gut transit survival curve">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={gut.transitCurve} margin={{ top: 8, right: 16, left: -10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.14)" />
                <XAxis dataKey="stage" tick={{ fontSize: 10, fill: '#334155' }} /><YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: '#334155' }} /><Tooltip />
                <Line type="monotone" dataKey="logCfu" name="Viable Log10 CFU/mL" stroke="#4F46E5" strokeWidth={3} dot={{ r: 5, fill: '#4F46E5' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <h2 className="text-sm font-bold text-text-primary mb-2">Simulated 24h Colonic SCFA &amp; Organic Acid Profile (mM)</h2>
          <div className="h-60" aria-label="Short-chain fatty acid bar chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scfaChartData} margin={{ top: 8, right: 16, left: -10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.14)" />
                <XAxis dataKey="metabolite" tick={{ fontSize: 11, fill: '#334155' }} /><YAxis tick={{ fontSize: 11, fill: '#334155' }} /><Tooltip />
                <Bar dataKey="value" name="Concentration (mM)" fill="#0D9488" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h2 className="text-sm font-bold text-text-primary">Mucin-Binding Affinity Curve (0–100 µg/mL Mucin)</h2>
          <span className="text-xs font-mono text-text-muted">Base adhesion score: {strain.baseScores.mucusAdhesion}/100</span>
        </div>
        <div className="h-56" aria-label="Mucin binding affinity curve">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={gut.mucinCurve} margin={{ top: 8, right: 16, left: -10, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.14)" />
              <XAxis dataKey="concentrationUgMl" tickFormatter={(v) => `${v} µg/mL`} tick={{ fontSize: 11, fill: '#334155' }} /><YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#334155' }} /><Tooltip />
              <Line type="monotone" dataKey="adhesionPct" name="Bound Adhesion %" stroke="#059669" strokeWidth={2.5} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
}
