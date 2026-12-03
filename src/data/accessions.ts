import { CURATED_STRAINS } from './strains';
import type { Strain } from '../types/bioinformatics';

export interface AccessionRecord {
  accession: string;
  database: 'NCBI RefSeq' | 'GenBank' | 'Synthetic Demo';
  strainId: string;
  organism: string;
  note: string;
}

export const ACCESSION_RECORDS: AccessionRecord[] = [
  {
    accession: 'NC_013198',
    database: 'NCBI RefSeq',
    strainId: 'lgg-atcc53103',
    organism: 'Lacticaseibacillus rhamnosus GG',
    note: 'Illustrative demo reference record for ATCC 53103.',
  },
  {
    accession: 'CP001853',
    database: 'GenBank',
    strainId: 'bb12-lactis',
    organism: 'Bifidobacterium animalis subsp. lactis BB-12',
    note: 'Illustrative demo reference record for DSM 15954.',
  },
  {
    accession: 'NZ_CP016270',
    database: 'NCBI RefSeq',
    strainId: 'lp299v-plantarum',
    organism: 'Lactiplantibacillus plantarum 299v',
    note: 'Illustrative demo reference record for DSM 9843.',
  },
  {
    accession: 'CP000033',
    database: 'GenBank',
    strainId: 'ncfm-acidophilus',
    organism: 'Lactobacillus acidophilus NCFM',
    note: 'Illustrative demo reference record for ATCC 700396.',
  },
  {
    accession: 'GCA_001298375',
    database: 'GenBank',
    strainId: 'sb-cncm745',
    organism: 'Saccharomyces boulardii CNCM I-745',
    note: 'Verify accession before use — illustrative eukaryotic yeast demo record.',
  },
  {
    accession: 'SYNTHETIC_E17',
    database: 'Synthetic Demo',
    strainId: 'ef-e17-flagged',
    organism: 'Enterococcus faecium Test-Strain E17',
    note: 'Synthetic demo strain carrying transferable AMR and virulence flags.',
  },
];

export function lookupMockAccession(rawAccession: string): Strain | null {
  const normalized = rawAccession.trim().toUpperCase();
  const match = ACCESSION_RECORDS.find((rec) => rec.accession.toUpperCase() === normalized);
  if (!match) return null;
  return CURATED_STRAINS.find((s) => s.id === match.strainId) ?? null;
}
