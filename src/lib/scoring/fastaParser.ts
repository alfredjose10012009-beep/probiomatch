import { lookupMockAccession } from '../../data/accessions';
import type { BlastHit, FastaScanResult, Strain } from '../../types/bioinformatics';

const DNA_REGEX = /^[ATGCN]+$/;
const PROTEIN_REGEX = /^[ACDEFGHIKLMNPQRSTVWYBXZ*]+$/;

export function fnv1aHash(str: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function scanFastaOrAccession(
  rawInput: string,
  mode: 'accession' | 'sequence',
): FastaScanResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      mode,
      valid: false,
      error: mode === 'accession' ? 'Enter an accession ID (e.g. NC_013198).' : 'Paste a FASTA nucleotide or protein sequence.',
    };
  }

  if (mode === 'accession') {
    const found = lookupMockAccession(trimmed);
    if (!found) {
      return {
        mode: 'accession',
        valid: false,
        error: 'Accession not found in demo database',
      };
    }
    return {
      mode: 'accession',
      valid: true,
      strain: found,
    };
  }

  const lines = trimmed.split(/\r?\n/);
  const headerLine = lines[0]?.startsWith('>') ? lines[0].slice(1).trim() : '';
  const bodyLines = lines[0]?.startsWith('>') ? lines.slice(1) : lines;
  const cleaned = bodyLines.join('').replace(/\s+/g, '').toUpperCase();

  if (cleaned.length < 30) {
    return {
      mode: 'sequence',
      valid: false,
      error: `Sequence must contain at least 30 residues or bases (received ${cleaned.length}).`,
    };
  }

  let sequenceType: 'DNA' | 'protein';
  if (DNA_REGEX.test(cleaned)) {
    sequenceType = 'DNA';
  } else if (PROTEIN_REGEX.test(cleaned)) {
    sequenceType = 'protein';
  } else {
    return {
      mode: 'sequence',
      valid: false,
      error: 'Sequence contains invalid characters outside standard DNA (ATGCN) or IUPAC amino-acid alphabets.',
    };
  }

  const hashInt = fnv1aHash(cleaned);
  const hashHex = hashInt.toString(16).padStart(8, '0').toUpperCase();
  const gcCount =
    sequenceType === 'DNA'
      ? (cleaned.match(/[GC]/g) ?? []).length
      : Math.round(cleaned.length * 0.48);
  const gcPct = Number(((gcCount / cleaned.length) * 100).toFixed(1));
  const orfCount = Math.floor(cleaned.length / 90) + 1;

  const sAcid = 55 + (hashInt % 36);
  const sBile = 55 + ((hashInt >>> 6) % 36);
  const sAdh = 55 + ((hashInt >>> 12) % 36);
  const hasFlaggedAmr = hashInt % 6 === 0;
  const sSafe = hasFlaggedAmr ? 15 : 88 + ((hashInt >>> 18) % 10);

  const labelSuffix = headerLine ? headerLine.slice(0, 28) : `SEQ-${hashHex.slice(0, 6)}`;
  const customId = `custom-${hashHex.toLowerCase()}`;

  const customStrain: Strain = {
    id: customId,
    name: `Custom Sequence (${labelSuffix})`,
    genus: 'Custom',
    taxonomy: `Simulated result — not real analysis • ${sequenceType} (${cleaned.length} ${sequenceType === 'DNA' ? 'bp' : 'aa'})`,
    organismType: 'bacteria',
    accession: `CUSTOM_${hashHex}`,
    isCustomSequence: true,
    summary: `Simulated result — not real analysis. Deterministic client-side FASTA scan (${sequenceType}, length ${cleaned.length}, GC ${gcPct}%, ${orfCount} predicted ORFs).`,
    optimalPhRange: [3.7, 6.6],
    optimalTempC: [4, 37],
    baseScores: {
      acidSurvival: sAcid,
      bileTolerance: sBile,
      mucusAdhesion: sAdh,
      geneticSafety: sSafe,
    },
    loci: [
      {
        id: `${customId}-tax`,
        label: '16S / Marker Match',
        category: 'Taxonomy',
        identityPct: Number((88 + (hashInt % 11) + 0.4).toFixed(1)),
        applicable: true,
        description: 'Simulated result — not real analysis. Deterministic taxonomic signature match.',
        coordinates: `1..${Math.min(cleaned.length, 1500)} (+)`,
        aminoAcidLength: sequenceType === 'protein' ? cleaned.length : Math.floor(cleaned.length / 3),
        hydrophobicityIndex: -0.22,
        activeSiteResidues: 'Simulated active motif (deterministic hash)',
      },
      {
        id: `${customId}-atpd`,
        label: 'atpD Locus',
        category: 'Acid/Bile',
        identityPct: Number((76 + ((hashInt >>> 4) % 21)).toFixed(1)),
        applicable: true,
        description: 'Simulated proton-extrusion score derived deterministically from sequence hash.',
        coordinates: `15..${Math.min(cleaned.length, 480)} (+)`,
        aminoAcidLength: 420,
        hydrophobicityIndex: -0.19,
        activeSiteResidues: 'Simulated Walker-A motif',
      },
      {
        id: `${customId}-adh`,
        label: 'Adhesin Domain',
        category: 'Adhesion',
        identityPct: Number((72 + ((hashInt >>> 8) % 24)).toFixed(1)),
        applicable: true,
        description: 'Simulated epithelial mucus-binding homolog score.',
        coordinates: `30..${Math.min(cleaned.length, 920)} (-)`,
        aminoAcidLength: 310,
        hydrophobicityIndex: -0.31,
        activeSiteResidues: 'Simulated lectin-like pocket',
      },
    ],
    amrGenes: hasFlaggedAmr ? ['tet(M)'] : [],
    virulenceGenes: [],
    scfaProfile: {
      lactateMm: Number((24 + (hashInt % 15)).toFixed(1)),
      acetateMm: Number((12 + ((hashInt >>> 5) % 12)).toFixed(1)),
      butyrateMm: Number((3.5 + ((hashInt >>> 10) % 4)).toFixed(1)),
    },
  };

  return {
    mode: 'sequence',
    valid: true,
    sequenceType,
    length: cleaned.length,
    gcPct,
    orfCount,
    hash: hashHex,
    strain: customStrain,
  };
}

export function getCustomStrainBlastHits(strain: Strain): BlastHit[] {
  if (!strain.isCustomSequence) return [];
  const seed = fnv1aHash(strain.id);
  const categories: Array<{
    geneSymbol: string;
    category: BlastHit['category'];
    baseId: number;
    exp: number;
    bit: number;
  }> = [
    { geneSymbol: '16S-sim', category: 'Taxonomy', baseId: 91.2, exp: 84, bit: 540 },
    { geneSymbol: 'atpD-sim', category: 'Acid/Bile', baseId: 84.5, exp: 52, bit: 365 },
    { geneSymbol: 'msa-sim', category: 'Adhesion', baseId: 78.6, exp: 31, bit: 248 },
    { geneSymbol: 'pln-sim', category: 'Bacteriocin', baseId: 71.4, exp: 12, bit: 118 },
    {
      geneSymbol: strain.amrGenes.length > 0 ? 'tet(M)-sim' : 'amr-distal',
      category: 'AMR/Virulence',
      baseId: strain.amrGenes.length > 0 ? 96.4 : 64.2,
      exp: strain.amrGenes.length > 0 ? 91 : 4,
      bit: strain.amrGenes.length > 0 ? 612 : 68,
    },
  ];

  return categories.map((item, idx) => {
    const jitter = ((seed >>> (idx * 3)) % 5) * 0.4;
    return {
      id: `bh-${strain.id}-${idx}`,
      strainId: strain.id,
      geneSymbol: item.geneSymbol,
      locusTag: `${strain.accession}_${idx + 1}`,
      querySeq: 'ATGGCTAGCAAAGGTCCGGATTTGAAAGCCGTGACCGGCTACATCCTGGA',
      subjectSeq: 'ATGGCTAGCAAAGGTCCGGATTTGAAAGCCGTGACCGGTTACATCCTGGA',
      identityPct: Number(Math.min(99.5, item.baseId + jitter).toFixed(1)),
      eValue: Number(`1e-${item.exp}`),
      bitScore: item.bit,
      alignmentLength: 180 + idx * 45,
      category: item.category,
      isIllustrative: true,
    };
  });
}
