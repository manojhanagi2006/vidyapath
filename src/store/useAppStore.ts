import { create } from 'zustand';
import { DEMO_PROFILE, EMPTY_PROFILE } from '../data/constants';
import type { Language, PlanStage, SavedPlanItem, StudentProfile } from '../types';
import type { Opportunity } from '../types';
import { OPPORTUNITIES } from '../data/opportunities';
import { api } from '../lib/api';

const STORAGE_KEYS = {
  PROFILE: 'vidyapath_profile_v1',
  PLAN: 'vidyapath_plan_v1',
  LANG: 'vidyapath_lang_v1',
  THEME: 'vidyapath_theme_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function getInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // Ignore
  }
  return 'light';
}

function applyThemeClass(theme: 'light' | 'dark') {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }
}

interface AppState {
  profile: StudentProfile;
  savedPlan: SavedPlanItem[];
  language: Language;
  theme: 'light' | 'dark';
  isDemoLoaded: boolean;
  opportunities: Opportunity[];
  opportunitiesLoading: boolean;
  apiError: string;
  loadOpportunities: () => Promise<void>;
  updateProfile: (patch: Partial<StudentProfile>) => void;
  loadDemoProfile: () => void;
  resetAllData: () => void;
  toggleSaveOpportunity: (opportunityId: string) => void;
  setPlanStage: (opportunityId: string, stage: PlanStage) => void;
  toggleDocumentChecked: (opportunityId: string, docName: string) => void;
  setLanguage: (lang: Language) => void;
  toggleTheme: () => void;
}

const initialTheme = getInitialTheme();
applyThemeClass(initialTheme);

export const useAppStore = create<AppState>((set, get) => ({
  profile: loadJson<StudentProfile>(STORAGE_KEYS.PROFILE, EMPTY_PROFILE),
  savedPlan: loadJson<SavedPlanItem[]>(STORAGE_KEYS.PLAN, []),
  language: loadJson<Language>(STORAGE_KEYS.LANG, 'en'),
  theme: initialTheme,
  isDemoLoaded: false,
  opportunities: OPPORTUNITIES,
  opportunitiesLoading: false,
  apiError: '',

  loadOpportunities: async () => {
    set({ opportunitiesLoading: true, apiError: '' });
    try {
      const opportunities = await api.opportunities();
      set({ opportunities, opportunitiesLoading: false });
    } catch (error) {
      set({ opportunities: OPPORTUNITIES, opportunitiesLoading: false,
        apiError: error instanceof Error ? error.message : 'Could not load listings from the backend.' });
    }
  },

  updateProfile: (patch) => {
    const next = { ...get().profile, ...patch };
    saveJson(STORAGE_KEYS.PROFILE, next);
    set({ profile: next, isDemoLoaded: false });
  },

  loadDemoProfile: () => {
    saveJson(STORAGE_KEYS.PROFILE, DEMO_PROFILE);
    set({ profile: DEMO_PROFILE, isDemoLoaded: true });
  },

  resetAllData: () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.PROFILE);
      localStorage.removeItem(STORAGE_KEYS.PLAN);
    } catch {
      // Ignore
    }
    set({ profile: EMPTY_PROFILE, savedPlan: [], isDemoLoaded: false });
  },

  toggleSaveOpportunity: (opportunityId) => {
    const current = get().savedPlan;
    const exists = current.some((item) => item.opportunityId === opportunityId);
    const next = exists
      ? current.filter((item) => item.opportunityId !== opportunityId)
      : [
          ...current,
          {
            opportunityId,
            stage: 'saved' as PlanStage,
            checkedDocs: [],
            updatedAt: new Date().toISOString(),
          },
        ];
    saveJson(STORAGE_KEYS.PLAN, next);
    set({ savedPlan: next });
  },

  setPlanStage: (opportunityId, stage) => {
    const current = get().savedPlan;
    const exists = current.some((item) => item.opportunityId === opportunityId);
    const next = exists
      ? current.map((item) =>
          item.opportunityId === opportunityId
            ? { ...item, stage, updatedAt: new Date().toISOString() }
            : item
        )
      : [
          ...current,
          {
            opportunityId,
            stage,
            checkedDocs: [],
            updatedAt: new Date().toISOString(),
          },
        ];
    saveJson(STORAGE_KEYS.PLAN, next);
    set({ savedPlan: next });
  },

  toggleDocumentChecked: (opportunityId, docName) => {
    const current = get().savedPlan;
    const exists = current.some((item) => item.opportunityId === opportunityId);
    const baseList = exists
      ? current
      : [
          ...current,
          {
            opportunityId,
            stage: 'preparing' as PlanStage,
            checkedDocs: [],
            updatedAt: new Date().toISOString(),
          },
        ];

    const next = baseList.map((item) => {
      if (item.opportunityId !== opportunityId) return item;
      const hasDoc = item.checkedDocs.includes(docName);
      const checkedDocs = hasDoc
        ? item.checkedDocs.filter((d) => d !== docName)
        : [...item.checkedDocs, docName];
      return {
        ...item,
        checkedDocs,
        updatedAt: new Date().toISOString(),
      };
    });

    saveJson(STORAGE_KEYS.PLAN, next);
    set({ savedPlan: next });
  },

  setLanguage: (language) => {
    saveJson(STORAGE_KEYS.LANG, language);
    set({ language });
  },

  toggleTheme: () => {
    const next = get().theme === 'light' ? 'dark' : 'light';
    saveJson(STORAGE_KEYS.THEME, next);
    applyThemeClass(next);
    set({ theme: next });
  },
}));
