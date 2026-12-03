import type { FoodMatrix, Strain } from '../../types/bioinformatics';

export type CompatibilityLevel = 'Compatible' | 'Borderline' | 'Unlikely';

export interface SurvivalCurvePoint {
  day: number;
  logCfu: number;
}

export interface SurvivalEvaluation {
  n0: number;
  effectivePh: number;
  kEff: number;
  mPh: number;
  mTemp: number;
  mAw: number;
  finalLogCfu: number;
  foodMatrixFit: number;
  acidStressPct: number;
  compatibility: CompatibilityLevel;
  explanation: string;
  curve: SurvivalCurvePoint[];
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function evaluateFoodSurvival(
  strain: Strain,
  foodMatrix: FoodMatrix,
  ph: number,
  tempC: number,
  shelfDays: number,
): SurvivalEvaluation {
  const n0 = 9.2;
  const kBase = 0.045;
  const [phMin, phMax] = strain.optimalPhRange;
  const effectivePh = ph + 0.15 * foodMatrix.bufferingCapacity;

  const mPh =
    1 +
    0.42 * Math.max(0, phMin - effectivePh) +
    0.25 * Math.max(0, effectivePh - phMax);
  const mTemp = 1 + 0.065 * Math.max(0, tempC - 4);
  const mAw = 0.75 + 0.5 * foodMatrix.waterActivity;
  const tStrain = strain.baseScores.acidSurvival / 100;

  const kEff = kBase * mPh * mTemp * mAw * (1 - 0.55 * tStrain);

  const curveDays = Array.from(new Set([0, 7, 14, 21, 28, 35, 42, shelfDays])).sort((a, b) => a - b);
  const curve: SurvivalCurvePoint[] = curveDays
    .filter((d) => d <= 42)
    .map((day) => ({
      day,
      logCfu: Number(Math.max(0, n0 - kEff * day).toFixed(2)),
    }));

  const finalLogCfu = Number(Math.max(0, n0 - kEff * shelfDays).toFixed(2));
  const foodMatrixFit = clamp(Math.round((finalLogCfu / n0) * 100), 0, 100);
  const acidStressPct = clamp(Math.round((100 * (mPh * mTemp - 1)) / 3), 0, 100);

  let compatibility: CompatibilityLevel;
  if (finalLogCfu >= 7.0 && foodMatrixFit >= 75) {
    compatibility = 'Compatible';
  } else if (finalLogCfu < 6.0 || foodMatrixFit < 55) {
    compatibility = 'Unlikely';
  } else {
    compatibility = 'Borderline';
  }

  const phDeltaNote =
    effectivePh < phMin
      ? `Buffered matrix pH (${effectivePh.toFixed(2)}) sits below ${strain.name}'s optimal lower bound (pH ${phMin.toFixed(1)}), accelerating proton-pump ATP expenditure.`
      : effectivePh > phMax
        ? `Buffered matrix pH (${effectivePh.toFixed(2)}) exceeds optimal upper bound (pH ${phMax.toFixed(1)}).`
        : `Buffered matrix pH (${effectivePh.toFixed(2)}) aligns within ${strain.name}'s optimal pH window (${phMin.toFixed(1)}–${phMax.toFixed(1)}).`;

  const explanation = `${phDeltaNote} In ${foodMatrix.name} (buffering capacity ${foodMatrix.bufferingCapacity.toFixed(2)}, aw ${foodMatrix.waterActivity.toFixed(2)}) stored at ${tempC}°C for ${shelfDays} days, predicted viable count settles at ${finalLogCfu.toFixed(2)} Log10 CFU/mL (${compatibility}).`;

  return {
    n0,
    effectivePh: Number(effectivePh.toFixed(2)),
    kEff: Number(kEff.toFixed(4)),
    mPh: Number(mPh.toFixed(3)),
    mTemp: Number(mTemp.toFixed(3)),
    mAw: Number(mAw.toFixed(3)),
    finalLogCfu,
    foodMatrixFit,
    acidStressPct,
    compatibility,
    explanation,
    curve,
  };
}
