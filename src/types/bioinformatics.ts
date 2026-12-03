export interface HeroLocus {
  id: string;
  title: string;
  subtitle: string;
  telemetryLine: string;
  region: 'upper' | 'upper-mid' | 'lower-mid' | 'lower';
}

export interface StrainTemplateStructure {
  pdbId: string;
  sourceOrganism: string;
  note: string;
  imageKey: 'pdbBshStructure' | 'pdbPilusStructure' | 'dnaStructure';
}

export interface StrainLocus {
  id: string;
  label: string;
  category: string;
  identityPct: number | null;
  applicable: boolean;
  description: string;
  coordinates: string;
  aminoAcidLength: number | null;
  hydrophobicityIndex: number | null;
  activeSiteResidues: string;
  templateStructure?: StrainTemplateStructure;
}

export interface Strain {
  id: string;
  name: string;
  genus: string;
  taxonomy: string;
  organismType: 'bacteria' | 'yeast';
  accession: string;
  accessionVerifyNote?: string;
  isSyntheticDemo?: boolean;
  isCustomSequence?: boolean;
  summary: string;
  optimalPhRange: [number, number];
  optimalTempC: [number, number];
  baseScores: {
    acidSurvival: number;
    bileTolerance: number;
    mucusAdhesion: number;
    geneticSafety: number;
  };
  loci: StrainLocus[];
  amrGenes: string[];
  virulenceGenes: string[];
  scfaProfile: {
    lactateMm: number;
    acetateMm: number;
    butyrateMm: number;
  };
}

export interface FoodMatrix {
  id: 'dairy' | 'juice' | 'cereal' | 'kefir';
  name: string;
  defaultPh: number;
  defaultTempC: number;
  defaultShelfDays: number;
  waterActivity: number;
  bufferingCapacity: number;
  description: string;
}

export interface BlastHit {
  id: string;
  strainId: string;
  geneSymbol: string;
  locusTag: string;
  querySeq: string;
  subjectSeq: string;
  identityPct: number;
  eValue: number;
  bitScore: number;
  alignmentLength: number;
  category: 'Adhesion' | 'Acid/Bile' | 'Bacteriocin' | 'Taxonomy' | 'AMR/Virulence';
  isIllustrative: true;
}

export interface FastaScanResult {
  mode: 'accession' | 'sequence';
  valid: boolean;
  error?: string;
  sequenceType?: 'DNA' | 'protein';
  length?: number;
  gcPct?: number;
  orfCount?: number;
  hash?: string;
  strain?: Strain;
}

export interface SafetyResult {
  strainId: string;
  status: 'SAFE' | 'FLAGGED';
  transferableAmrHits: Array<{
    gene: string;
    antibioticClass: string;
    mechanism: string;
  }>;
  virulenceHits: Array<{
    gene: string;
    factor: string;
    riskNote: string;
  }>;
  antibioticMatrix: Array<{
    antibiotic: 'Tetracycline' | 'Vancomycin' | 'Erythromycin' | 'Ampicillin' | 'Gentamicin';
    status: 'Susceptible' | 'Resistant' | 'Intrinsic (Non-Transferable)';
    geneticBasis: string;
    efspNote?: string;
  }>;
  checklist: Array<{
    id: string;
    step: string;
    rationale: string;
    required: boolean;
  }>;
}

export interface SavedProject {
  id: string;
  name: string;
  strainId: string;
  foodMatrixId: FoodMatrix['id'];
  overallFit: number;
  safetyStatus: 'SAFE' | 'FLAGGED';
  createdAt: string;
  researcherNote: string;
}

export interface RunLog {
  id: string;
  timestamp: string;
  durationMs: number;
  strainId: string;
  strainName: string;
  foodMatrixId: FoodMatrix['id'];
  actionType: 'PIPELINE_RUN' | 'FASTA_SCAN' | 'PH_SIMULATION' | 'REPORT_EXPORT';
  resultSummary: string;
  overallFit: number;
  safetyStatus: 'SAFE' | 'FLAGGED';
}

export interface RegisteredAccount {
  usernameOrEmail: string;
  passwordHash: string;
  salt: string;
  displayName: string;
}

export interface UserProfile {
  id: string;
  usernameOrEmail: string;
  displayName: string;
  institution: string;
  email: string;
  authProvider: 'local' | 'google' | 'demo';
  signedInAt: string;
}

export interface Settings {
  blastEValueCutoff: number;
  minIdentityPct: number;
  fluidMotion: 'off' | 'subtle' | 'dynamic';
  weights: {
    acidSurvival: number;
    bileTolerance: number;
    mucusAdhesion: number;
    foodMatrixFit: number;
    geneticSafety: number;
  };
}

export interface BioStoreState {
  user: UserProfile | null;
  registeredAccounts: RegisteredAccount[];
  activeStrainId: string;
  activeFoodId: FoodMatrix['id'];
  foodSimParams: {
    ph: number;
    tempC: number;
    shelfDays: number;
  };
  gutSimParams: {
    gastricPh: number;
    bilePct: number;
  };
  settings: Settings;
  projects: SavedProject[];
  runLogs: RunLog[];
  customStrains: Strain[];
  loginDemo: () => void;
  registerLocal: (
    usernameOrEmail: string,
    passwordHash: string,
    salt: string,
    displayName: string,
  ) => { ok: boolean; error?: string };
  loginLocal: (
    usernameOrEmail: string,
    verifyFn: (salt: string, hash: string) => Promise<boolean>,
  ) => Promise<{ ok: boolean; error?: string }>;
  loginGoogleSim: () => void;
  logout: () => void;
  updateProfile: (updates: Partial<Pick<UserProfile, 'displayName' | 'institution' | 'email'>>) => void;
  setActiveStrain: (strainId: string) => void;
  setActiveFood: (foodId: FoodMatrix['id']) => void;
  setFoodSimParams: (params: Partial<{ ph: number; tempC: number; shelfDays: number }>) => void;
  setGutSimParams: (params: Partial<{ gastricPh: number; bilePct: number }>) => void;
  updateSettings: (partial: Partial<Settings>) => void;
  rebalanceWeights: (changedKey: keyof Settings['weights'], newValue: number) => void;
  addCustomStrain: (strain: Strain) => void;
  saveProject: (project: Omit<SavedProject, 'id' | 'createdAt'>) => void;
  addRunLog: (log: Omit<RunLog, 'id' | 'timestamp'>) => void;
  resetDemoData: () => void;
}
