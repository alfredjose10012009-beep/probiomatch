export const ASSET_URLS = {
  labMicrobiology:
    'https://commons.wikimedia.org/wiki/Special:FilePath/Classical_laboratory_methods_in_microbiology.jpg',
  petriLactobacillus:
    'https://commons.wikimedia.org/wiki/Special:FilePath/Lactobacillus_spp..JPG',
  microscopyYogurt:
    'https://commons.wikimedia.org/wiki/Special:FilePath/Lactobacillus_delbrueckii_subsp._bulgaricus_in_yogurt.jpg',
  fermentedYogurt:
    'https://commons.wikimedia.org/wiki/Special:FilePath/Joghurt.jpg',
  scientistPortrait1:
    'https://commons.wikimedia.org/wiki/Special:FilePath/Scientist_working_in_laboratory_(1).jpg',
  scientistPortrait2:
    'https://commons.wikimedia.org/wiki/Special:FilePath/Scientist_at_computer.jpg',
  pdbBshStructure:
    'https://commons.wikimedia.org/wiki/Special:FilePath/2BJF.pdb.png',
  pdbPilusStructure:
    'https://commons.wikimedia.org/wiki/Special:FilePath/3PHS.pdb.png',
  dnaStructure:
    'https://commons.wikimedia.org/wiki/Special:FilePath/DNA_Structure%2BKey%2BLabelled.pn_NoBB.png',
} as const;

export type AssetKey = keyof typeof ASSET_URLS;

export interface WikimediaAttribution {
  key: AssetKey;
  title: string;
  sourceUrl: string;
  attributionNote: string;
}

export const WIKIMEDIA_ATTRIBUTIONS: WikimediaAttribution[] = [
  {
    key: 'labMicrobiology',
    title: 'Classical laboratory methods in microbiology',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Classical_laboratory_methods_in_microbiology.jpg',
    attributionNote: 'Wikimedia Commons (CC BY-SA / Public Domain)',
  },
  {
    key: 'petriLactobacillus',
    title: 'Lactobacillus spp. colonies',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lactobacillus_spp..JPG',
    attributionNote: 'Wikimedia Commons',
  },
  {
    key: 'microscopyYogurt',
    title: 'Lactobacillus delbrueckii subsp. bulgaricus in yogurt',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Lactobacillus_delbrueckii_subsp._bulgaricus_in_yogurt.jpg',
    attributionNote: 'Wikimedia Commons',
  },
  {
    key: 'fermentedYogurt',
    title: 'Fermented dairy yogurt (Joghurt)',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Joghurt.jpg',
    attributionNote: 'Wikimedia Commons',
  },
  {
    key: 'scientistPortrait1',
    title: 'Scientist working in laboratory',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Scientist_working_in_laboratory_(1).jpg',
    attributionNote: 'Wikimedia Commons',
  },
  {
    key: 'scientistPortrait2',
    title: 'Scientist at computer',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Scientist_at_computer.jpg',
    attributionNote: 'Wikimedia Commons',
  },
  {
    key: 'pdbBshStructure',
    title: 'PDB 2BJF conjugated bile salt hydrolase structure',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:2BJF.pdb.png',
    attributionNote: 'Wikimedia Commons / RCSB PDB 2BJF',
  },
  {
    key: 'pdbPilusStructure',
    title: 'PDB 3PHS pilin subunit structure',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:3PHS.pdb.png',
    attributionNote: 'Wikimedia Commons / RCSB PDB 3PHS',
  },
  {
    key: 'dnaStructure',
    title: 'DNA Structure Diagram',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:DNA_Structure%2BKey%2BLabelled.pn_NoBB.png',
    attributionNote: 'Wikimedia Commons',
  },
];
