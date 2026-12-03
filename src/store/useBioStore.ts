import { create } from 'zustand';
import { getFoodMatrixById } from '../data/foodMatrices';
import { rebalanceWeights as computeRebalancedWeights } from '../lib/scoring/suitability';
import type {
  BioStoreState,
  FoodMatrix,
  RegisteredAccount,
  RunLog,
  SavedProject,
  Settings,
  Strain,
  UserProfile,
} from '../types/bioinformatics';

const STORAGE_KEY = 'probiomatch_state_v1';

interface PersistedSlice {
  user: UserProfile | null;
  registeredAccounts: RegisteredAccount[];
  activeStrainId: string;
  activeFoodId: FoodMatrix['id'];
  foodSimParams: { ph: number; tempC: number; shelfDays: number };
  gutSimParams: { gastricPh: number; bilePct: number };
  settings: Settings;
  projects: SavedProject[];
  runLogs: RunLog[];
  customStrains: Strain[];
}

const DEFAULT_SETTINGS: Settings = {
  blastEValueCutoff: 1e-5,
  minIdentityPct: 70,
  fluidMotion: 'subtle',
  weights: {
    acidSurvival: 20,
    bileTolerance: 20,
    mucusAdhesion: 20,
    foodMatrixFit: 20,
    geneticSafety: 20,
  },
};

const SEED_PROJECTS: SavedProject[] = [
  {
    id: 'proj-lgg-dairy',
    name: 'L. rhamnosus GG — Yogurt Stability Pre-Screen',
    strainId: 'lgg-atcc53103',
    foodMatrixId: 'dairy',
    overallFit: 90,
    safetyStatus: 'SAFE',
    createdAt: '2026-11-28T09:30:00.000Z',
    researcherNote: 'Strong SpaCBA adhesion & casein-buffered 28-day retention (>8.3 Log10 CFU/mL).',
  },
  {
    id: 'proj-lp299v-cereal',
    name: 'L. plantarum 299v — Fermented Oat Beverage',
    strainId: 'lp299v-plantarum',
    foodMatrixId: 'cereal',
    overallFit: 88,
    safetyStatus: 'SAFE',
    createdAt: '2026-11-30T14:15:00.000Z',
    researcherNote: 'Evaluate mannose-specific adhesin retention across 35-day ambient/chilled transition.',
  },
];

const SEED_RUN_LOGS: RunLog[] = [
  {
    id: 'run-seed-1',
    timestamp: '2026-11-25T10:10:00.000Z',
    durationMs: 420,
    strainId: 'ncfm-acidophilus',
    strainName: 'Lactobacillus acidophilus NCFM',
    foodMatrixId: 'dairy',
    actionType: 'PIPELINE_RUN',
    resultSummary: 'Dairy pH 4.3 pre-screen completed (SAFE)',
    overallFit: 88,
    safetyStatus: 'SAFE',
  },
  {
    id: 'run-seed-2',
    timestamp: '2026-11-26T11:22:00.000Z',
    durationMs: 315,
    strainId: 'lp299v-plantarum',
    strainName: 'Lactiplantibacillus plantarum 299v',
    foodMatrixId: 'juice',
    actionType: 'PH_SIMULATION',
    resultSummary: 'Citrus juice pH 3.4 decay simulation (Compatible)',
    overallFit: 85,
    safetyStatus: 'SAFE',
  },
  {
    id: 'run-seed-3',
    timestamp: '2026-11-27T15:05:00.000Z',
    durationMs: 280,
    strainId: 'ef-e17-flagged',
    strainName: 'Enterococcus faecium Test-Strain E17',
    foodMatrixId: 'dairy',
    actionType: 'PIPELINE_RUN',
    resultSummary: 'Safety gatekeeper FLAGGED tet(M), vanA, esp',
    overallFit: 58,
    safetyStatus: 'FLAGGED',
  },
  {
    id: 'run-seed-4',
    timestamp: '2026-11-28T09:30:00.000Z',
    durationMs: 390,
    strainId: 'bb12-lactis',
    strainName: 'Bifidobacterium animalis subsp. lactis BB-12',
    foodMatrixId: 'dairy',
    actionType: 'PIPELINE_RUN',
    resultSummary: 'High bile salt hydrolase homology (PDB 2BJF ref)',
    overallFit: 89,
    safetyStatus: 'SAFE',
  },
  {
    id: 'run-seed-5',
    timestamp: '2026-11-29T16:45:00.000Z',
    durationMs: 260,
    strainId: 'sb-cncm745',
    strainName: 'Saccharomyces boulardii CNCM I-745',
    foodMatrixId: 'kefir',
    actionType: 'PH_SIMULATION',
    resultSummary: 'Eukaryotic yeast 18S/ITS screening in plant-based kefir',
    overallFit: 86,
    safetyStatus: 'SAFE',
  },
  {
    id: 'run-seed-6',
    timestamp: '2026-11-30T14:15:00.000Z',
    durationMs: 340,
    strainId: 'lp299v-plantarum',
    strainName: 'Lactiplantibacillus plantarum 299v',
    foodMatrixId: 'cereal',
    actionType: 'REPORT_EXPORT',
    resultSummary: 'Exported FAO/WHO dossier for fermented oat matrix',
    overallFit: 88,
    safetyStatus: 'SAFE',
  },
  {
    id: 'run-seed-7',
    timestamp: '2026-12-01T08:40:00.000Z',
    durationMs: 375,
    strainId: 'lgg-atcc53103',
    strainName: 'Lacticaseibacillus rhamnosus GG',
    foodMatrixId: 'dairy',
    actionType: 'PIPELINE_RUN',
    resultSummary: 'Baseline L. rhamnosus GG dairy screening passed',
    overallFit: 90,
    safetyStatus: 'SAFE',
  },
];

function buildInitialPersisted(): PersistedSlice {
  const dairy = getFoodMatrixById('dairy');
  return {
    user: null,
    registeredAccounts: [],
    activeStrainId: 'lgg-atcc53103',
    activeFoodId: 'dairy',
    foodSimParams: {
      ph: dairy.defaultPh,
      tempC: dairy.defaultTempC,
      shelfDays: dairy.defaultShelfDays,
    },
    gutSimParams: {
      gastricPh: 2.3,
      bilePct: 0.3,
    },
    settings: { ...DEFAULT_SETTINGS, weights: { ...DEFAULT_SETTINGS.weights } },
    projects: SEED_PROJECTS,
    runLogs: SEED_RUN_LOGS,
    customStrains: [],
  };
}

function loadPersistedState(): PersistedSlice {
  const fallback = buildInitialPersisted();
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedSlice>;
    return {
      user: parsed.user ?? null,
      registeredAccounts: Array.isArray(parsed.registeredAccounts) ? parsed.registeredAccounts : [],
      activeStrainId: parsed.activeStrainId ?? fallback.activeStrainId,
      activeFoodId: parsed.activeFoodId ?? fallback.activeFoodId,
      foodSimParams: parsed.foodSimParams ?? fallback.foodSimParams,
      gutSimParams: parsed.gutSimParams ?? fallback.gutSimParams,
      settings: parsed.settings
        ? {
            ...DEFAULT_SETTINGS,
            ...parsed.settings,
            weights: { ...DEFAULT_SETTINGS.weights, ...(parsed.settings.weights ?? {}) },
          }
        : fallback.settings,
      projects: Array.isArray(parsed.projects) ? parsed.projects : fallback.projects,
      runLogs: Array.isArray(parsed.runLogs) ? parsed.runLogs : fallback.runLogs,
      customStrains: Array.isArray(parsed.customStrains) ? parsed.customStrains : [],
    };
  } catch {
    return fallback;
  }
}

function savePersistedState(state: BioStoreState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const slice: PersistedSlice = {
      user: state.user,
      registeredAccounts: state.registeredAccounts,
      activeStrainId: state.activeStrainId,
      activeFoodId: state.activeFoodId,
      foodSimParams: state.foodSimParams,
      gutSimParams: state.gutSimParams,
      settings: state.settings,
      projects: state.projects,
      runLogs: state.runLogs,
      customStrains: state.customStrains,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slice));
  } catch {
    // Ignore storage quota or private-mode errors safely.
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

const initial = loadPersistedState();

export const useBioStore = create<BioStoreState>((set, get) => ({
  ...initial,

  loginDemo: () => {
    const user: UserProfile = {
      id: 'demo-nahyan',
      usernameOrEmail: 'nahyan.nawaf@probiomatch.demo',
      displayName: 'Nahyan Bin Nawaf',
      institution: 'Functional Food & Microbiome Informatics Lab',
      email: 'nahyan.nawaf@probiomatch.demo',
      authProvider: 'demo',
      signedInAt: new Date().toISOString(),
    };
    set({ user });
    savePersistedState(get());
  },

  registerLocal: (usernameOrEmail, passwordHash, salt, displayName) => {
    const normalized = usernameOrEmail.trim().toLowerCase();
    const existing = get().registeredAccounts.find(
      (a) => a.usernameOrEmail.toLowerCase() === normalized,
    );
    if (existing) {
      return { ok: false, error: 'An account with that username or email already exists.' };
    }
    const newAccount: RegisteredAccount = {
      usernameOrEmail: usernameOrEmail.trim(),
      passwordHash,
      salt,
      displayName: displayName.trim() || usernameOrEmail.trim(),
    };
    const user: UserProfile = {
      id: makeId('usr'),
      usernameOrEmail: newAccount.usernameOrEmail,
      displayName: newAccount.displayName,
      institution: 'Independent Research Workspace',
      email: newAccount.usernameOrEmail.includes('@')
        ? newAccount.usernameOrEmail
        : `${normalized}@research.local`,
      authProvider: 'local',
      signedInAt: new Date().toISOString(),
    };
    set((state) => ({
      registeredAccounts: [...state.registeredAccounts, newAccount],
      user,
    }));
    savePersistedState(get());
    return { ok: true };
  },

  loginLocal: async (usernameOrEmail, verifyFn) => {
    const normalized = usernameOrEmail.trim().toLowerCase();
    const account = get().registeredAccounts.find(
      (a) => a.usernameOrEmail.toLowerCase() === normalized,
    );
    if (!account) {
      return { ok: false, error: 'Incorrect username or password' };
    }
    const valid = await verifyFn(account.salt, account.passwordHash);
    if (!valid) {
      return { ok: false, error: 'Incorrect username or password' };
    }
    const user: UserProfile = {
      id: makeId('usr'),
      usernameOrEmail: account.usernameOrEmail,
      displayName: account.displayName,
      institution: 'Independent Research Workspace',
      email: account.usernameOrEmail.includes('@')
        ? account.usernameOrEmail
        : `${normalized}@research.local`,
      authProvider: 'local',
      signedInAt: new Date().toISOString(),
    };
    set({ user });
    savePersistedState(get());
    return { ok: true };
  },

  loginGoogleSim: () => {
    const user: UserProfile = {
      id: 'google-sim-researcher',
      usernameOrEmail: 'researcher@gmail.com',
      displayName: 'Dr. Amina Rahman (Google Sim)',
      institution: 'Probiotic Formulation Consortium',
      email: 'researcher@gmail.com',
      authProvider: 'google',
      signedInAt: new Date().toISOString(),
    };
    set({ user });
    savePersistedState(get());
  },

  logout: () => {
    set({ user: null });
    savePersistedState(get());
  },

  updateProfile: (updates) => {
    const current = get().user;
    if (!current) return;
    set({ user: { ...current, ...updates } });
    savePersistedState(get());
  },

  setActiveStrain: (strainId) => {
    set({ activeStrainId: strainId });
    savePersistedState(get());
  },

  setActiveFood: (foodId) => {
    const matrix = getFoodMatrixById(foodId);
    set({
      activeFoodId: foodId,
      foodSimParams: {
        ph: matrix.defaultPh,
        tempC: matrix.defaultTempC,
        shelfDays: matrix.defaultShelfDays,
      },
    });
    savePersistedState(get());
  },

  setFoodSimParams: (params) => {
    set((state) => ({
      foodSimParams: { ...state.foodSimParams, ...params },
    }));
    savePersistedState(get());
  },

  setGutSimParams: (params) => {
    set((state) => ({
      gutSimParams: { ...state.gutSimParams, ...params },
    }));
    savePersistedState(get());
  },

  updateSettings: (partial) => {
    set((state) => ({
      settings: {
        ...state.settings,
        ...partial,
        weights: partial.weights ? { ...partial.weights } : state.settings.weights,
      },
    }));
    savePersistedState(get());
  },

  rebalanceWeights: (changedKey, newValue) => {
    set((state) => ({
      settings: {
        ...state.settings,
        weights: computeRebalancedWeights(state.settings.weights, changedKey, newValue),
      },
    }));
    savePersistedState(get());
  },

  addCustomStrain: (strain) => {
    set((state) => ({
      customStrains: [strain, ...state.customStrains.filter((s) => s.id !== strain.id)].slice(0, 6),
      activeStrainId: strain.id,
    }));
    savePersistedState(get());
  },

  saveProject: (project) => {
    const next: SavedProject = {
      ...project,
      id: makeId('proj'),
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      projects: [next, ...state.projects],
    }));
    savePersistedState(get());
  },

  addRunLog: (log) => {
    const next: RunLog = {
      ...log,
      id: makeId('run'),
      timestamp: new Date().toISOString(),
    };
    set((state) => ({
      runLogs: [next, ...state.runLogs],
    }));
    savePersistedState(get());
  },

  resetDemoData: () => {
    const fresh = buildInitialPersisted();
    const currentUser = get().user;
    const currentAccounts = get().registeredAccounts;
    set({
      ...fresh,
      user: currentUser,
      registeredAccounts: currentAccounts,
    });
    savePersistedState(get());
  },
}));
