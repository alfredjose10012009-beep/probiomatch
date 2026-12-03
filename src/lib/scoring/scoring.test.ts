import { describe, expect, it } from 'vitest';
import { getFoodMatrixById } from '../../data/foodMatrices';
import { CURATED_STRAINS, getStrainById } from '../../data/strains';
import { scanFastaOrAccession } from './fastaParser';
import { evaluateGutTransit } from './gutTransit';
import { evaluateSafety } from './safetyEngine';
import { computeOverallFit, rebalanceWeights } from './suitability';
import { evaluateFoodSurvival } from './survivalModel';

describe('ProBioMatch Scoring & Biological Models', () => {
  const lgg = getStrainById('lgg-atcc53103');
  const e17 = getStrainById('ef-e17-flagged');
  const sb = getStrainById('sb-cncm745');
  const dairy = getFoodMatrixById('dairy');
  const juice = getFoodMatrixById('juice');

  const equalWeights = {
    acidSurvival: 20,
    bileTolerance: 20,
    mucusAdhesion: 20,
    foodMatrixFit: 20,
    geneticSafety: 20,
  };

  it('computes weighted OverallFit accurately for SAFE strains', () => {
    const survival = evaluateFoodSurvival(lgg, dairy, dairy.defaultPh, dairy.defaultTempC, dairy.defaultShelfDays);
    const safety = evaluateSafety(lgg);
    const result = computeOverallFit(lgg, survival.foodMatrixFit, equalWeights, safety.status);
    expect(safety.status).toBe('SAFE');
    expect(result.safetyPenaltyApplied).toBe(false);
    expect(result.overallFit).toBeGreaterThan(80);
  });

  it('caps geneticSafety at 15 and applies penalty when strain is FLAGGED', () => {
    const safety = evaluateSafety(e17);
    expect(safety.status).toBe('FLAGGED');
    expect(safety.transferableAmrHits.map((h) => h.gene)).toEqual(expect.arrayContaining(['tet(M)', 'vanA']));
    expect(safety.virulenceHits.map((h) => h.gene)).toContain('esp');

    const survival = evaluateFoodSurvival(e17, dairy, 4.3, 4, 28);
    const result = computeOverallFit(e17, survival.foodMatrixFit, equalWeights, safety.status);
    expect(result.safetyPenaltyApplied).toBe(true);
    expect(result.effectiveGeneticSafety).toBe(15);
  });

  it('rebalances integer weight sliders to always sum to exactly 100', () => {
    const cases = [
      rebalanceWeights(equalWeights, 'acidSurvival', 55),
      rebalanceWeights(equalWeights, 'geneticSafety', 100),
      rebalanceWeights(equalWeights, 'foodMatrixFit', 0),
      rebalanceWeights({ acidSurvival: 0, bileTolerance: 0, mucusAdhesion: 0, foodMatrixFit: 0, geneticSafety: 100 }, 'geneticSafety', 33),
    ];

    for (const w of cases) {
      const sum = w.acidSurvival + w.bileTolerance + w.mucusAdhesion + w.foodMatrixFit + w.geneticSafety;
      expect(sum).toBe(100);
      Object.values(w).forEach((v) => {
        expect(Number.isInteger(v)).toBe(true);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(100);
      });
    }
  });

  it('models faster Log10 CFU/mL decay in unbuffered low-pH juice vs buffered dairy', () => {
    const dairyRes = evaluateFoodSurvival(lgg, dairy, dairy.defaultPh, dairy.defaultTempC, 28);
    const juiceRes = evaluateFoodSurvival(lgg, juice, juice.defaultPh, juice.defaultTempC, 28);
    expect(dairyRes.finalLogCfu).toBeGreaterThan(juiceRes.finalLogCfu);
    expect(dairyRes.compatibility).toBe('Compatible');
    expect(juiceRes.acidStressPct).toBeGreaterThan(dairyRes.acidStressPct);
  });

  it('yields higher gut viability for high-acid/bile strains than weaker strains', () => {
    const strongGut = evaluateGutTransit(lgg, 8.2, 2.3, 0.3);
    const weakStrain = {
      ...lgg,
      baseScores: { acidSurvival: 45, bileTolerance: 40, mucusAdhesion: 50, geneticSafety: 90 },
    };
    const weakGut = evaluateGutTransit(weakStrain, 8.2, 2.3, 0.3);
    expect(strongGut.gutViabilityPct).toBeGreaterThan(weakGut.gutViabilityPct);
    expect(strongGut.transitCurve).toHaveLength(4);
    expect(strongGut.mucinCurve).toHaveLength(7);
  });

  it('applies intrinsic lactobacilli and yeast rules in the 5-drug antibiotic matrix', () => {
    const lggSafety = evaluateSafety(lgg);
    const vancLgg = lggSafety.antibioticMatrix.find((a) => a.antibiotic === 'Vancomycin');
    const gentLgg = lggSafety.antibioticMatrix.find((a) => a.antibiotic === 'Gentamicin');
    expect(vancLgg?.status).toBe('Intrinsic (Non-Transferable)');
    expect(gentLgg?.status).toBe('Intrinsic (Non-Transferable)');
    expect(gentLgg?.efspNote).toContain('EFSA');

    const sbSafety = evaluateSafety(sb);
    expect(sbSafety.status).toBe('SAFE');
    expect(sbSafety.antibioticMatrix.every((row) => row.status === 'Intrinsic (Non-Transferable)')).toBe(true);
    expect(CURATED_STRAINS).toHaveLength(6);
  });

  it('validates FASTA sequences, rejects invalid input, and looks up mock accessions', () => {
    const accOk = scanFastaOrAccession('NC_013198', 'accession');
    expect(accOk.valid).toBe(true);
    expect(accOk.strain?.id).toBe('lgg-atcc53103');

    const accMissing = scanFastaOrAccession('UNKNOWN_999', 'accession');
    expect(accMissing.valid).toBe(false);
    expect(accMissing.error).toContain('not found');

    const tooShort = scanFastaOrAccession('>short\nATGCATGC', 'sequence');
    expect(tooShort.valid).toBe(false);

    const invalidChars = scanFastaOrAccession('>bad\nATGC123456789012345678901234567890', 'sequence');
    expect(invalidChars.valid).toBe(false);

    const validDna = scanFastaOrAccession(
      '>demo_strain_orf\nATGGCTAGCAAAGGTCCGGATTTGAAAGCCGTGACCGGCTACATCCTGGACCATGCCCTGA',
      'sequence',
    );
    expect(validDna.valid).toBe(true);
    expect(validDna.sequenceType).toBe('DNA');
    expect(validDna.strain?.isCustomSequence).toBe(true);
    expect(validDna.strain?.summary).toContain('Simulated result');
  });
});
