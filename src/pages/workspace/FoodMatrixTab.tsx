import { useState } from 'react';
import { FlaskConical, Play } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { FOOD_MATRICES, getFoodMatrixById } from '../../data/foodMatrices';
import { getStrainById } from '../../data/strains';
import { evaluateSafety } from '../../lib/scoring/safetyEngine';
import { computeOverallFit } from '../../lib/scoring/suitability';
import { evaluateFoodSurvival } from '../../lib/scoring/survivalModel';
import { useBioStore } from '../../store/useBioStore';
import { GlassCard } from '../../components/common/GlassCard';
import { FoodMatrixGauges } from './FoodMatrixGauges';

export function FoodMatrixTab() {
  const { activeStrainId, activeFoodId, foodSimParams, settings, customStrains, setActiveFood, setFoodSimParams, addRunLog } = useBioStore();
  const [simLoggedMsg, setSimLoggedMsg] = useState<string | null>(null);

  const strain = getStrainById(activeStrainId, customStrains);
  const foodMatrix = getFoodMatrixById(activeFoodId);
  const survival = evaluateFoodSurvival(strain, foodMatrix, foodSimParams.ph, foodSimParams.tempC, foodSimParams.shelfDays);

  const handleRunSimulation = () => {
    const safety = evaluateSafety(strain);
    const { overallFit } = computeOverallFit(strain, survival.foodMatrixFit, settings.weights, safety.status);
    addRunLog({
      durationMs: 185,
      strainId: strain.id,
      strainName: strain.name,
      foodMatrixId: foodMatrix.id,
      actionType: 'PH_SIMULATION',
      resultSummary: `${foodMatrix.name} pH ${foodSimParams.ph.toFixed(1)}, ${foodSimParams.tempC}°C, ${foodSimParams.shelfDays}d → ${survival.finalLogCfu.toFixed(2)} Log10 CFU/mL (${survival.compatibility})`,
      overallFit,
      safetyStatus: safety.status,
    });
    setSimLoggedMsg('Simulation logged to session Time Log.');
    window.setTimeout(() => setSimLoggedMsg(null), 2600);
  };

  const badgeClass = survival.compatibility === 'Compatible'
    ? 'bg-emerald-50 text-accent-safe border-emerald-200'
    : survival.compatibility === 'Borderline'
      ? 'bg-amber-50 text-accent-warn border-amber-200'
      : 'bg-red-50 text-accent-flag border-red-200';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <GlassCard className="lg:col-span-5 p-5 space-y-4">
        <div>
          <h1 className="text-lg font-bold text-text-primary flex items-center gap-2"><FlaskConical className="h-4 w-4 text-accent-primary" /> 06 Food Matrix &amp; First-Order pH Simulator</h1>
          <p className="text-xs text-text-muted mt-1">{foodMatrix.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {FOOD_MATRICES.map((m) => (
            <button key={m.id} type="button" onClick={() => setActiveFood(m.id)}
              className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${m.id === activeFoodId ? 'border-indigo-500 bg-indigo-50 text-accent-primary shadow-sm' : 'border-indigo-100 bg-white/90 text-text-secondary hover:border-indigo-300'}`}>
              <div>{m.name}</div>
              <div className="text-[10px] font-mono text-text-muted">Default pH {m.defaultPh} • aw {m.waterActivity}</div>
            </button>
          ))}
        </div>

        <div className="space-y-3 pt-1">
          <label className="block text-xs font-semibold text-text-secondary">
            <div className="flex justify-between mb-1"><span>Matrix pH</span><span className="font-mono text-accent-primary">pH {foodSimParams.ph.toFixed(1)} (Eff. {survival.effectivePh.toFixed(2)})</span></div>
            <input type="range" min={2.5} max={7.0} step={0.1} value={foodSimParams.ph} onChange={(e) => setFoodSimParams({ ph: Number(e.target.value) })} className="w-full accent-indigo-600" />
          </label>
          <label className="block text-xs font-semibold text-text-secondary">
            <div className="flex justify-between mb-1"><span>Storage Temperature</span><span className="font-mono text-accent-primary">{foodSimParams.tempC} °C</span></div>
            <input type="range" min={4} max={25} step={1} value={foodSimParams.tempC} onChange={(e) => setFoodSimParams({ tempC: Number(e.target.value) })} className="w-full accent-indigo-600" />
          </label>
          <label className="block text-xs font-semibold text-text-secondary">
            <div className="flex justify-between mb-1"><span>Shelf-Life Horizon</span><span className="font-mono text-accent-primary">{foodSimParams.shelfDays} days</span></div>
            <input type="range" min={7} max={42} step={1} value={foodSimParams.shelfDays} onChange={(e) => setFoodSimParams({ shelfDays: Number(e.target.value) })} className="w-full accent-indigo-600" />
          </label>
        </div>

        <button type="button" onClick={handleRunSimulation} className="w-full iridescent-cta rounded-xl py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2">
          <Play className="h-4 w-4" /> Run Simulation (Log to Audit Trail)
        </button>
        {simLoggedMsg && <p className="text-xs font-semibold text-accent-safe text-center">✓ {simLoggedMsg}</p>}
      </GlassCard>

      <div className="lg:col-span-7 space-y-5">
        <GlassCard className="p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-text-primary">First-Order Log10 CFU/mL Decay — {strain.name}</h2>
              <p className="text-xs font-mono text-text-muted">k_eff = {survival.kEff} day⁻¹ • Day {foodSimParams.shelfDays}: {survival.finalLogCfu.toFixed(2)} Log10 CFU/mL</p>
            </div>
            <span className={`rounded-full border px-3 py-1 text-xs font-bold ${badgeClass}`}>{survival.compatibility} • Fit {survival.foodMatrixFit}/100</span>
          </div>
          <div className="h-64" aria-label="First-order probiotic shelf-life survival curve">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={survival.curve} margin={{ top: 10, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.14)" />
                <XAxis dataKey="day" tickFormatter={(d) => `Day ${d}`} tick={{ fontSize: 11, fill: '#334155' }} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: '#334155' }} />
                <Tooltip />
                <ReferenceLine y={7.0} stroke="#059669" strokeDasharray="4 4" />
                <ReferenceLine y={6.0} stroke="#B45309" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="logCfu" name="Log10 CFU/mL" stroke="#4F46E5" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
        <FoodMatrixGauges foodMatrix={foodMatrix} strain={strain} survival={survival} />
      </div>
    </div>
  );
}
