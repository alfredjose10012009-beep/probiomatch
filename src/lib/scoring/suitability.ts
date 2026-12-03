import type { FoodMatrix, SafetyResult, Settings, Strain } from '../../types/bioinformatics';
import { evaluateGutTransit } from './gutTransit';
import { evaluateSafety } from './safetyEngine';
import { evaluateFoodSurvival } from './survivalModel';

export interface StrainScoreBreakdown {
  strain: Strain;
  overallFit: number;
  acidSurvival: number;
  bileTolerance: number;
  mucusAdhesion: number;
  foodMatrixFit: number;
  effectiveGeneticSafety: number;
  safety: SafetyResult;
  safetyPenaltyApplied: boolean;
  gutViabilityPct: number;
  barrierIntegrityPct: number;
  finalLogCfu: number;
}

export function computeOverallFit(
  strain: Strain,
  foodMatrixFit: number,
  weights: Settings['weights'],
  safetyStatus: SafetyResult['status'],
): { overallFit: number; effectiveGeneticSafety: number; safetyPenaltyApplied: boolean } {
  const safetyPenaltyApplied = safetyStatus === 'FLAGGED';
  const effectiveGeneticSafety = safetyPenaltyApplied
    ? Math.min(strain.baseScores.geneticSafety, 15)
    : strain.baseScores.geneticSafety;

  const weightedSum =
    weights.acidSurvival * strain.baseScores.acidSurvival +
    weights.bileTolerance * strain.baseScores.bileTolerance +
    weights.mucusAdhesion * strain.baseScores.mucusAdhesion +
    weights.foodMatrixFit * foodMatrixFit +
    weights.geneticSafety * effectiveGeneticSafety;

  return {
    overallFit: Math.round(weightedSum / 100),
    effectiveGeneticSafety,
    safetyPenaltyApplied,
  };
}

export function evaluateFullStrainProfile(
  strain: Strain,
  foodMatrix: FoodMatrix,
  foodSimParams: { ph: number; tempC: number; shelfDays: number },
  gutSimParams: { gastricPh: number; bilePct: number },
  weights: Settings['weights'],
): StrainScoreBreakdown {
  const safety = evaluateSafety(strain);
  const survival = evaluateFoodSurvival(
    strain,
    foodMatrix,
    foodSimParams.ph,
    foodSimParams.tempC,
    foodSimParams.shelfDays,
  );
  const gut = evaluateGutTransit(
    strain,
    survival.finalLogCfu,
    gutSimParams.gastricPh,
    gutSimParams.bilePct,
  );
  const { overallFit, effectiveGeneticSafety, safetyPenaltyApplied } = computeOverallFit(
    strain,
    survival.foodMatrixFit,
    weights,
    safety.status,
  );

  return {
    strain,
    overallFit,
    acidSurvival: strain.baseScores.acidSurvival,
    bileTolerance: strain.baseScores.bileTolerance,
    mucusAdhesion: strain.baseScores.mucusAdhesion,
    foodMatrixFit: survival.foodMatrixFit,
    effectiveGeneticSafety,
    safety,
    safetyPenaltyApplied,
    gutViabilityPct: gut.gutViabilityPct,
    barrierIntegrityPct: gut.barrierIntegrityPct,
    finalLogCfu: survival.finalLogCfu,
  };
}

export function rebalanceWeights(
  current: Settings['weights'],
  changedKey: keyof Settings['weights'],
  rawNewValue: number,
): Settings['weights'] {
  const clampedNew = Math.max(0, Math.min(100, Math.round(rawNewValue)));
  const remainder = 100 - clampedNew;

  const keys: Array<keyof Settings['weights']> = [
    'acidSurvival',
    'bileTolerance',
    'mucusAdhesion',
    'foodMatrixFit',
    'geneticSafety',
  ];
  const otherKeys = keys.filter((k) => k !== changedKey);
  const otherSum = otherKeys.reduce((acc, k) => acc + current[k], 0);

  const exactShares = otherKeys.map((k) =>
    otherSum === 0 ? remainder / otherKeys.length : (current[k] / otherSum) * remainder,
  );

  const floored = exactShares.map((v) => Math.floor(v));
  let leftover = remainder - floored.reduce((acc, v) => acc + v, 0);

  const remaindersWithIdx = exactShares
    .map((v, idx) => ({ idx, frac: v - floored[idx] }))
    .sort((a, b) => b.frac - a.frac);

  for (let i = 0; i < remaindersWithIdx.length && leftover > 0; i += 1) {
    floored[remaindersWithIdx[i].idx] += 1;
    leftover -= 1;
  }

  const next: Settings['weights'] = { ...current, [changedKey]: clampedNew };
  otherKeys.forEach((k, idx) => {
    next[k] = floored[idx];
  });

  return next;
}
