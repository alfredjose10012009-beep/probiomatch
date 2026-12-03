export interface ReviewItem {
  id: string;
  name: string;
  initials: string;
  role: string;
  rating: string;
  quote: string;
  imageKey: 'scientistPortrait1' | 'scientistPortrait2';
}

export const ILLUSTRATIVE_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    name: 'Dr. Meera Krishnan',
    initials: 'MK',
    role: 'Senior Food Technologist, Dairy R&D',
    rating: '5.0',
    quote:
      'Cut our initial probiotic strain triage for low-pH fermented beverages from weeks of manual literature search down to minutes.',
    imageKey: 'scientistPortrait1',
  },
  {
    id: 'rev-2',
    name: 'Dr. Arjun Nair',
    initials: 'AN',
    role: 'Gut Microbiome Researcher',
    rating: '5.0',
    quote:
      'Having BLAST trait hits, bile-tolerance genes, and AMR safety flags unified in one luminous interface makes pre-screening completely transparent.',
    imageKey: 'scientistPortrait2',
  },
  {
    id: 'rev-3',
    name: 'Elena Vance, M.Sc.',
    initials: 'EV',
    role: 'Functional Food QA Lead',
    rating: '4.9',
    quote:
      'The clear distinction between in-silico predictions and mandatory wet-lab validation assays aligns directly with FAO/WHO standards.',
    imageKey: 'scientistPortrait1',
  },
];
