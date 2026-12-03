import type { SafetyResult, Strain } from '../../types/bioinformatics';

export const TRANSFERABLE_AMR_WATCHLIST = [
  'tet(M)',
  'tet(W)',
  'vanA',
  'vanB',
  'ermB',
  "aac(6')-aph(2'')",
] as const;

export const VIRULENCE_WATCHLIST = ['esp', 'cylA', 'hyl', 'gelE'] as const;

const AMR_METADATA: Record<string, { antibioticClass: string; mechanism: string }> = {
  'tet(M)': {
    antibioticClass: 'Tetracyclines',
    mechanism: 'Tn916 conjugative transposon ribosomal protection protein',
  },
  'tet(W)': {
    antibioticClass: 'Tetracyclines',
    mechanism: 'Mobile ribosomal protection GTPase',
  },
  vanA: {
    antibioticClass: 'Glycopeptides (Vancomycin)',
    mechanism: 'Tn1546 plasmid-borne D-Ala-D-Lac ligase',
  },
  vanB: {
    antibioticClass: 'Glycopeptides (Vancomycin)',
    mechanism: 'Conjugative transposon D-Ala-D-Lac ligase cluster',
  },
  ermB: {
    antibioticClass: 'Macrolides (Erythromycin)',
    mechanism: '23S rRNA adenine N-6 methyltransferase on mobile element',
  },
  "aac(6')-aph(2'')": {
    antibioticClass: 'Aminoglycosides (Gentamicin)',
    mechanism: 'Bifunctional plasmid-encoded aminoglycoside-modifying enzyme',
  },
};

const VIRULENCE_METADATA: Record<string, { factor: string; riskNote: string }> = {
  esp: {
    factor: 'Enterococcal Surface Protein (esp)',
    riskNote: 'Pathogenicity island marker linked to urinary/endocarditis biofilm persistence.',
  },
  cylA: {
    factor: 'Cytolysin Activator (cylA)',
    riskNote: 'Hemolytic/bacteriocin toxin activator associated with mucosal tissue damage.',
  },
  hyl: {
    factor: 'Hyaluronidase (hyl)',
    riskNote: 'Extracellular matrix-degrading enzyme linked to invasive enterococci.',
  },
  gelE: {
    factor: 'Gelatinase (gelE)',
    riskNote: 'Zinc metalloprotease capable of cleaving host collagen and complement factors.',
  },
};

const INTRINSIC_LACTOBACILLI = ['Lacticaseibacillus', 'Lactiplantibacillus', 'Lactobacillus'];

export function evaluateSafety(strain: Strain): SafetyResult {
  const transferableSet = new Set<string>(TRANSFERABLE_AMR_WATCHLIST);
  const transferableAmrHits = strain.amrGenes
    .filter((gene) => transferableSet.has(gene))
    .map((gene) => ({
      gene,
      antibioticClass: AMR_METADATA[gene]?.antibioticClass ?? 'Transferable AMR',
      mechanism: AMR_METADATA[gene]?.mechanism ?? 'Mobile resistance determinant detected in CARD screen',
    }));

  const virulenceHits = strain.virulenceGenes.map((gene) => ({
    gene,
    factor: VIRULENCE_METADATA[gene]?.factor ?? `Virulence Locus (${gene})`,
    riskNote:
      VIRULENCE_METADATA[gene]?.riskNote ??
      'Potential pathogenicity island factor detected in VFDB screen.',
  }));

  const isFlagged = transferableAmrHits.length > 0 || virulenceHits.length > 0;
  const isYeast = strain.organismType === 'yeast';
  const isIntrinsicLacto = INTRINSIC_LACTOBACILLI.includes(strain.genus);

  const hasGene = (candidates: string[]) => strain.amrGenes.some((g) => candidates.includes(g));

  const antibioticMatrix: SafetyResult['antibioticMatrix'] = [
    {
      antibiotic: 'Tetracycline',
      status: hasGene(['tet(M)', 'tet(W)'])
        ? 'Resistant'
        : isYeast
          ? 'Intrinsic (Non-Transferable)'
          : 'Susceptible',
      geneticBasis: hasGene(['tet(M)', 'tet(W)'])
        ? 'Transferable tet(M)/tet(W) ribosomal protection determinant'
        : isYeast
          ? 'Eukaryotic 80S ribosome (intrinsic non-transferable tolerance)'
          : 'No transferable tet resistance determinants detected',
    },
    {
      antibiotic: 'Vancomycin',
      status: hasGene(['vanA', 'vanB'])
        ? 'Resistant'
        : isYeast || isIntrinsicLacto
          ? 'Intrinsic (Non-Transferable)'
          : 'Susceptible',
      geneticBasis: hasGene(['vanA', 'vanB'])
        ? 'Acquired vanA/vanB D-Ala-D-Lac ligase operon'
        : isYeast
          ? 'Chitin/glucan fungal cell wall lacks peptidoglycan target'
          : isIntrinsicLacto
            ? 'Chromosomal D-Ala-D-Lac peptidoglycan precursor (intrinsic in lactobacilli)'
            : 'No acquired glycopeptide resistance genes detected',
    },
    {
      antibiotic: 'Erythromycin',
      status: hasGene(['ermB'])
        ? 'Resistant'
        : isYeast
          ? 'Intrinsic (Non-Transferable)'
          : 'Susceptible',
      geneticBasis: hasGene(['ermB'])
        ? 'Mobile ermB 23S rRNA methylase detected'
        : isYeast
          ? 'Eukaryotic 80S ribosome (intrinsic non-transferable tolerance)'
          : 'No erm-family methylase genes detected',
    },
    {
      antibiotic: 'Ampicillin',
      status: isYeast ? 'Intrinsic (Non-Transferable)' : 'Susceptible',
      geneticBasis: isYeast
        ? 'Fungal cell wall lacks bacterial PBP targets'
        : 'No acquired beta-lactamase determinants detected',
    },
    {
      antibiotic: 'Gentamicin',
      status: hasGene(["aac(6')-aph(2'')"])
        ? 'Resistant'
        : isYeast || isIntrinsicLacto
          ? 'Intrinsic (Non-Transferable)'
          : 'Susceptible',
      geneticBasis: hasGene(["aac(6')-aph(2'')"])
        ? "Plasmid-borne aac(6')-aph(2'') modifying enzyme"
        : isYeast
          ? 'Eukaryotic 80S ribosome (intrinsic non-transferable tolerance)'
          : isIntrinsicLacto
            ? 'Membrane potential-limited aminoglycoside uptake in lactobacilli'
            : 'No acquired aminoglycoside resistance genes detected',
      efspNote: isIntrinsicLacto
        ? 'Intrinsic aminoglycoside tolerance in lactobacilli — verify MIC against EFSA cut-offs'
        : undefined,
    },
  ];

  const checklist: SafetyResult['checklist'] = [
    {
      id: 'chk-mic',
      step: 'Clinical MIC Antibiotic Susceptibility Assay',
      rationale: isFlagged
        ? `CRITICAL STOP: Verify phenotype for flagged genes (${[...strain.amrGenes, ...strain.virulenceGenes].join(', ')}) per FAO/WHO 2002 & EFSA FEEDAP breakpoints before any formulation.`
        : isYeast
          ? 'Confirm antifungal susceptibility profile (amphotericin B, fluconazole) and absence of bacterial contamination.'
          : 'Perform broth microdilution MIC testing against EFSA cut-off values (Tetracycline, Erythromycin, Ampicillin, Gentamicin).',
      required: true,
    },
    {
      id: 'chk-gastric',
      step: 'Simulated Gastric Juice & Bile Tolerance Assay',
      rationale: `Validate predicted gastric survival (acid score ${strain.baseScores.acidSurvival}/100) and duodenal bile tolerance (${strain.baseScores.bileTolerance}/100) in INFOGEST-aligned pH 2.5 / 0.3% oxgall media.`,
      required: true,
    },
    {
      id: 'chk-caco2',
      step: 'Caco-2 / HT29-MTX Mucin Adhesion Assay',
      rationale: isYeast
        ? 'Quantify cell-wall mannan binding and barrier transepithelial electrical resistance (TEER) on HT29-MTX monolayers.'
        : `Verify predicted epithelial adhesion (${strain.baseScores.mucusAdhesion}/100) and absence of hemolytic or cytotoxic activity on Caco-2/HT29-MTX co-cultures.`,
      required: true,
    },
  ];

  return {
    strainId: strain.id,
    status: isFlagged ? 'FLAGGED' : 'SAFE',
    transferableAmrHits,
    virulenceHits,
    antibioticMatrix,
    checklist,
  };
}
