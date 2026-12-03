import type { FoodMatrix, Strain } from '../../types/bioinformatics';
import type { SurvivalEvaluation } from '../../lib/scoring/survivalModel';
import { GlassCard } from '../../components/common/GlassCard';

export function FoodMatrixGauges({
  foodMatrix,
  strain,
  survival,
}: {
  foodMatrix: FoodMatrix;
  strain: Strain;
  survival: SurvivalEvaluation;
}) {
  const awScalePct = Math.round(((foodMatrix.waterActivity - 0.6) / 0.4) * 100);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <GlassCard className="p-4 space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-text-secondary">Water Activity (aw) Scale (0.60–1.00)</span>
            <span className="font-mono text-accent-primary">{foodMatrix.waterActivity.toFixed(2)}</span>
          </div>
          <div className="h-2.5 rounded-full bg-indigo-100 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-teal-400 to-indigo-600" style={{ width: `${awScalePct}%` }} />
          </div>
          <p className="text-[11px] text-text-muted">Buffering capacity: {foodMatrix.bufferingCapacity.toFixed(2)}</p>
        </GlassCard>

        <GlassCard className="p-4 space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-text-secondary">Acid &amp; Thermal Stress Index</span>
            <span className="font-mono text-accent-warn">{survival.acidStressPct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-amber-100 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500" style={{ width: `${survival.acidStressPct}%` }} />
          </div>
          <p className="text-[11px] text-text-muted">Optimal strain window: pH {strain.optimalPhRange[0]}–{strain.optimalPhRange[1]}</p>
        </GlassCard>
      </div>

      <GlassCard className="p-4 text-xs leading-relaxed text-text-secondary">
        <strong className="text-text-primary">Food-Science Interpretation:</strong> {survival.explanation}
      </GlassCard>
    </>
  );
}
