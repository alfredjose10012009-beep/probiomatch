import type { Strain } from '../../types/bioinformatics';
import { clamp } from './survivalModel';

export interface TransitStagePoint {
  stage: string;
  logCfu: number;
}

export interface MucinBindingPoint {
  concentrationUgMl: number;
  adhesionPct: number;
}

export interface GutTransitEvaluation {
  deltaGastric: number;
  deltaBile: number;
  nPostGastric: number;
  nPostBile: number;
  nColon: number;
  gutViabilityPct: number;
  barrierIntegrityPct: number;
  scfa: {
    lactateMm: number;
    acetateMm: number;
    butyrateMm: number;
  };
  transitCurve: TransitStagePoint[];
  mucinCurve: MucinBindingPoint[];
}

const MUCIN_CONCENTRATIONS = [0, 10, 20, 40, 60, 80, 100];

export function evaluateGutTransit(
  strain: Strain,
  nIn: number,
  gastricPh: number,
  bilePct: number,
): GutTransitEvaluation {
  const deltaGastric = -1.6 * (1 - 0.78 * (strain.baseScores.acidSurvival / 100)) * (3.2 - gastricPh);
  const deltaBile = -1.3 * (bilePct / 0.3) * (1 - 0.8 * (strain.baseScores.bileTolerance / 100));

  const nPostGastric = Math.max(0, nIn + deltaGastric);
  const nPostBile = Math.max(0, nPostGastric + deltaBile);
  const nColon = nPostBile;

  const transitCurve: TransitStagePoint[] = [
    { stage: 'Food Exit (N_in)', logCfu: Number(nIn.toFixed(2)) },
    { stage: 'Post-Gastric (2h)', logCfu: Number(nPostGastric.toFixed(2)) },
    { stage: 'Post-Bile (4h)', logCfu: Number(nPostBile.toFixed(2)) },
    { stage: 'Colonic Niche', logCfu: Number(nColon.toFixed(2)) },
  ];

  const gutViabilityPct = clamp(
    Math.round(
      100 *
        Math.pow(10, (deltaGastric + deltaBile) / 4) *
        (0.6 + 0.4 * (strain.baseScores.mucusAdhesion / 100)),
    ),
    5,
    99,
  );

  const vFactor = gutViabilityPct / 100;
  const lactateMm = Number((strain.scfaProfile.lactateMm * (0.7 + 0.3 * vFactor)).toFixed(1));
  const acetateMm = Number((strain.scfaProfile.acetateMm * (0.7 + 0.3 * vFactor)).toFixed(1));
  const butyrateMm = Number((strain.scfaProfile.butyrateMm * (0.7 + 0.3 * vFactor)).toFixed(1));

  const barrierIntegrityPct = clamp(
    Math.round(45 + 0.3 * strain.baseScores.mucusAdhesion + 0.25 * gutViabilityPct + 2 * butyrateMm),
    0,
    99,
  );

  const kd = 40 - 0.3 * strain.baseScores.mucusAdhesion;
  const mucinCurve: MucinBindingPoint[] = MUCIN_CONCENTRATIONS.map((c) => ({
    concentrationUgMl: c,
    adhesionPct: Number(((strain.baseScores.mucusAdhesion * c) / (kd + c)).toFixed(1)),
  }));

  return {
    deltaGastric: Number(deltaGastric.toFixed(3)),
    deltaBile: Number(deltaBile.toFixed(3)),
    nPostGastric: Number(nPostGastric.toFixed(2)),
    nPostBile: Number(nPostBile.toFixed(2)),
    nColon: Number(nColon.toFixed(2)),
    gutViabilityPct,
    barrierIntegrityPct,
    scfa: {
      lactateMm,
      acetateMm,
      butyrateMm,
    },
    transitCurve,
    mucinCurve,
  };
}
