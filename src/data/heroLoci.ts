import type { HeroLocus } from '../types/bioinformatics';

export const HERO_LOCI: HeroLocus[] = [
  {
    id: 'locus-16s',
    title: '16S rRNA',
    subtitle: 'Taxonomic Marker • 99.4% Sequence Identity',
    telemetryLine: 'Taxonomic Marker • 99.4% Sequence Identity | Confirmed Lacticaseibacillus rhamnosus',
    region: 'upper',
  },
  {
    id: 'locus-spacba',
    title: 'SpaCBA Pili',
    subtitle: 'Mucus-Binding Pilus Cluster • Illustrative Demo Locus',
    telemetryLine: 'Mucus-Binding Pilus Cluster • Illustrative Demo Locus | High Intestinal Epithelial Adhesion',
    region: 'upper-mid',
  },
  {
    id: 'locus-bsh',
    title: 'bsh Gene',
    subtitle: 'Bile Salt Hydrolase • Reference Template PDB 2BJF',
    telemetryLine: 'Bile Salt Hydrolase • Reference Template PDB 2BJF | 97.8% Homology | Duodenal Bile Survival',
    region: 'lower-mid',
  },
  {
    id: 'locus-atpd',
    title: 'atpD Locus',
    subtitle: 'F0F1-ATPase Proton Pump • 98.4% Identity',
    telemetryLine: 'F0F1-ATPase Proton Pump • 98.4% Identity | Gastric Acid Tolerance (pH 2.5)',
    region: 'lower',
  },
];
