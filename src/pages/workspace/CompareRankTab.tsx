import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis,
  Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { getFoodMatrixById } from '../../data/foodMatrices';
import { CURATED_STRAINS } from '../../data/strains';
import { evaluateFullStrainProfile } from '../../lib/scoring/suitability';
import { useBioStore } from '../../store/useBioStore';
import { GlassCard } from '../../components/common/GlassCard';
import { CompareWeightPanel } from './CompareWeightPanel';

const SERIES_COLORS = ['#4F46E5', '#0D9488', '#D97706'];

export function CompareRankTab() {
  const { activeFoodId, foodSimParams, gutSimParams, settings, customStrains, rebalanceWeights, setActiveStrain } = useBioStore();
  const allStrains = [...customStrains, ...CURATED_STRAINS];
  const [selectedIds, setSelectedIds] = useState<string[]>(['lgg-atcc53103', 'bb12-lactis', 'lp299v-plantarum']);
  const activeFood = getFoodMatrixById(activeFoodId);

  const profiles = allStrains
    .map((strain) => evaluateFullStrainProfile(strain, activeFood, foodSimParams, gutSimParams, settings.weights))
    .sort((a, b) => b.overallFit - a.overallFit);

  const compared = selectedIds
    .map((id) => profiles.find((p) => p.strain.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const toggleStrain = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.length > 2 ? prev.filter((x) => x !== id) : prev
        : prev.length >= 3 ? [prev[1], prev[2], id] : [...prev, id],
    );
  };

  const radarData = ['Acid Survival', 'Bile Tolerance', 'Mucus Adhesion', 'Food Matrix Fit', 'Genetic Safety'].map((axis) => {
    const row: Record<string, string | number> = { axis };
    compared.forEach((item) => {
      row[item.strain.id] =
        axis === 'Acid Survival' ? item.acidSurvival
          : axis === 'Bile Tolerance' ? item.bileTolerance
            : axis === 'Mucus Adhesion' ? item.mucusAdhesion
              : axis === 'Food Matrix Fit' ? item.foodMatrixFit
                : item.effectiveGeneticSafety;
    });
    return row;
  });

  return (
    <div className="space-y-5">
      <GlassCard className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-accent-primary" /> 08 Multi-Strain Comparator &amp; Weight Ranker
            </h1>
            <p className="text-xs text-text-muted">Select 2–3 strains for side-by-side Radar &amp; Bar comparison in {activeFood.name} (pH {foodSimParams.ph.toFixed(1)}).</p>
          </div>
          <span className="text-xs font-mono font-semibold text-accent-primary">Comparing {compared.length}/3</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {allStrains.map((strain) => (
            <button key={strain.id} type="button" onClick={() => toggleStrain(strain.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition ${selectedIds.includes(strain.id) ? 'bg-accent-primary text-white border-accent-primary shadow-sm' : 'bg-white/90 text-text-secondary border-indigo-200 hover:border-indigo-400'}`}>
              {strain.name}{strain.isSyntheticDemo ? ' (Synthetic demo strain)' : ''}
            </button>
          ))}
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GlassCard className="p-5">
          <h2 className="text-sm font-bold text-text-primary mb-2">5-Axis Phenotypic &amp; Safety Radar</h2>
          <div className="h-72" aria-label="5-axis probiotic strain radar chart">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(99,102,241,0.22)" />
                <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11, fill: '#334155' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                {compared.map((item, idx) => (
                  <Radar key={item.strain.id} name={item.strain.name.split(' ').slice(0, 2).join(' ')} dataKey={item.strain.id}
                    stroke={SERIES_COLORS[idx % SERIES_COLORS.length]} fill={SERIES_COLORS[idx % SERIES_COLORS.length]} fillOpacity={0.18} />
                ))}
                <Legend wrapperStyle={{ fontSize: 11 }} /><Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <h2 className="text-sm font-bold text-text-primary mb-2">Grouped Criterion Comparison</h2>
          <div className="h-72" aria-label="Grouped criterion bar chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={radarData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.14)" />
                <XAxis dataKey="axis" tick={{ fontSize: 10, fill: '#334155' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#334155' }} />
                <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
                {compared.map((item, idx) => (
                  <Bar key={item.strain.id} dataKey={item.strain.id} name={item.strain.name.split(' ').slice(0, 2).join(' ')} fill={SERIES_COLORS[idx % SERIES_COLORS.length]} radius={[4, 4, 0, 0]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      <CompareWeightPanel weights={settings.weights} profiles={profiles} foodName={activeFood.name} onRebalance={rebalanceWeights} onSelectStrain={setActiveStrain} />
    </div>
  );
}
