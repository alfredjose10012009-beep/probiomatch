import { SlidersHorizontal, Trophy } from 'lucide-react';
import type { StrainScoreBreakdown } from '../../lib/scoring/suitability';
import type { Settings } from '../../types/bioinformatics';
import { GlassCard } from '../../components/common/GlassCard';

const WEIGHT_LABELS: Array<{ key: keyof Settings['weights']; label: string }> = [
  { key: 'acidSurvival', label: 'Acid Survival' },
  { key: 'bileTolerance', label: 'Bile Tolerance' },
  { key: 'mucusAdhesion', label: 'Mucus Adhesion' },
  { key: 'foodMatrixFit', label: 'Food Matrix Fit' },
  { key: 'geneticSafety', label: 'Genetic Safety' },
];

export function CompareWeightPanel({
  weights,
  profiles,
  foodName,
  onRebalance,
  onSelectStrain,
}: {
  weights: Settings['weights'];
  profiles: StrainScoreBreakdown[];
  foodName: string;
  onRebalance: (key: keyof Settings['weights'], val: number) => void;
  onSelectStrain: (id: string) => void;
}) {
  const weightSum =
    weights.acidSurvival +
    weights.bileTolerance +
    weights.mucusAdhesion +
    weights.foodMatrixFit +
    weights.geneticSafety;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <GlassCard className="lg:col-span-5 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-text-primary flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-accent-primary" />
            Auto-Rebalancing Criteria Weights
          </h2>
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-mono font-bold text-accent-primary border border-indigo-200">
            Sum = {weightSum}%
          </span>
        </div>

        <div className="space-y-2.5">
          {WEIGHT_LABELS.map(({ key, label }) => (
            <label key={key} className="block text-xs font-semibold text-text-secondary">
              <div className="flex justify-between mb-1">
                <span>{label}</span>
                <span className="font-mono text-accent-primary">{weights[key]}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={weights[key]}
                onChange={(e) => onRebalance(key, Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </label>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="lg:col-span-7 p-5 space-y-3">
        <h2 className="text-sm font-bold text-text-primary flex items-center gap-2">
          <Trophy className="h-4 w-4 text-accent-warn" />
          Weighted Candidate Leaderboard ({foodName})
        </h2>

        <div className="space-y-2">
          {profiles.map((item, rankIdx) => (
            <button
              key={item.strain.id}
              type="button"
              onClick={() => onSelectStrain(item.strain.id)}
              className="w-full text-left rounded-xl border border-indigo-100 bg-white/90 hover:border-indigo-300 px-3.5 py-2.5 flex items-center justify-between gap-3 transition-all duration-300"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="h-6 w-6 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-mono font-bold text-accent-primary flex items-center justify-center shrink-0">
                  {rankIdx + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-text-primary truncate">
                    {item.strain.name}
                    {item.strain.isSyntheticDemo ? ' (Synthetic demo strain)' : ''}
                  </p>
                  <p className="text-[11px] font-mono text-text-muted">
                    Food Fit {item.foodMatrixFit} • Gut {item.gutViabilityPct}% • Safety {item.effectiveGeneticSafety}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${item.safety.status === 'SAFE' ? 'bg-emerald-50 text-accent-safe border border-emerald-200' : 'bg-red-50 text-accent-flag border border-red-200'}`}>
                  {item.safety.status}
                </span>
                <span className="text-base font-bold font-mono text-accent-primary w-10 text-right">
                  {item.overallFit}
                </span>
              </div>
            </button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
