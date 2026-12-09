import { create } from 'zustand';
import {
  ActivityItem,
  BatchQueueItem,
  ExportRecord,
  StudioProject,
  StudioSettings,
  ToastMessage,
  VisualCustomization,
} from '../types/studio';

const INITIAL_SETTINGS: StudioSettings = {
  fullName: '',
  email: '',
  appearance: 'graphite',
  sampleRate: '',
  playbackBuffer: '',
  autoNormalizeImports: false,
  defaultAudioFormat: '',
  defaultVideoQuality: '',
  notifyExportComplete: false,
  notifyBatchAlerts: false,
  notifyProductUpdates: false,
};

interface StudioState {
  projects: StudioProject[];
  activeProjectId: string;
  batchQueue: BatchQueueItem[];
  exports: ExportRecord[];
  activities: ActivityItem[];
  settings: StudioSettings;
  toasts: ToastMessage[];
  quickSearchOpen: boolean;

  // Player state
  isPlaying: boolean;
  currentTime: number;
  volume: number;
  isMuted: boolean;
  isLooping: boolean;
  isShuffled: boolean;

  // Actions
  setActiveProject: (id: string) => void;
  addProject: (project: StudioProject) => void;
  updateProject: (id: string, patch: Partial<StudioProject>) => void;
  updateProjectVisuals: (id: string, visuals: Partial<VisualCustomization>) => void;
  renameProject: (id: string, newTitle: string) => void;
  duplicateProject: (id: string) => void;
  deleteProject: (id: string) => void;

  // Player actions
  setIsPlaying: (playing: boolean) => void;
  togglePlay: () => void;
  setCurrentTime: (time: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  toggleLoop: () => void;
  toggleShuffle: () => void;

  // Batch actions
  addBatchFiles: (items: BatchQueueItem[]) => void;
  updateBatchItem: (id: string, patch: Partial<BatchQueueItem>) => void;
  removeBatchItem: (id: string) => void;
  retryBatchItem: (id: string) => void;

  // Export & Activity
  addExportRecord: (record: ExportRecord) => void;
  addActivity: (item: Omit<ActivityItem, 'id'>) => void;

  // Settings
  updateSettings: (patch: Partial<StudioSettings>) => void;

  // UI & Toasts
  setQuickSearchOpen: (open: boolean) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

export const useStudioStore = create<StudioState>((set, get) => ({
  projects: [],
  activeProjectId: '',
  batchQueue: [],
  exports: [],
  activities: [],
  settings: INITIAL_SETTINGS,
  toasts: [],
  quickSearchOpen: false,

  isPlaying: false,
  currentTime: 0,
  volume: 0.8,
  isMuted: false,
  isLooping: false,
  isShuffled: false,

  setActiveProject: (id) => set({ activeProjectId: id, currentTime: 0, isPlaying: false }),

  addProject: (project) =>
    set((state) => ({
      projects: [project, ...state.projects],
      activeProjectId: project.id,
      currentTime: 0,
      isPlaying: false,
    })),

  updateProject: (id, patch) =>
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? { ...p, ...patch, lastEdited: 'Just now' } : p)),
    })),

  updateProjectVisuals: (id, visuals) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, visuals: { ...p.visuals, ...visuals }, lastEdited: 'Just now' } : p
      ),
    })),

  renameProject: (id, newTitle) =>
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? { ...p, title: newTitle, lastEdited: 'Just now' } : p)),
    })),

  duplicateProject: (id) => {
    const original = get().projects.find((p) => p.id === id);
    if (!original) return;
    const copy: StudioProject = {
      ...original,
      id: `proj-${Date.now()}`,
      title: `${original.title} (Copy)`,
      status: 'Draft',
      lastEdited: 'Just now',
      createdAt: 'Today',
    };
    set((state) => ({ projects: [copy, ...state.projects] }));
  },

  deleteProject: (id) =>
    set((state) => {
      const remaining = state.projects.filter((p) => p.id !== id);
      const nextActive =
        state.activeProjectId === id ? (remaining[0]?.id ?? '') : state.activeProjectId;
      return {
        projects: remaining,
        activeProjectId: nextActive,
        isPlaying: false,
        currentTime: 0,
      };
    }),

  setIsPlaying: (isPlaying) => set({ isPlaying }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  setCurrentTime: (currentTime) => set({ currentTime }),
  setVolume: (volume) => set({ volume: Math.max(0, Math.min(1, volume)), isMuted: volume === 0 }),
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),
  toggleLoop: () => set((state) => ({ isLooping: !state.isLooping })),
  toggleShuffle: () => set((state) => ({ isShuffled: !state.isShuffled })),

  addBatchFiles: (items) => set((state) => ({ batchQueue: [...items, ...state.batchQueue] })),
  updateBatchItem: (id, patch) =>
    set((state) => ({
      batchQueue: state.batchQueue.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    })),
  removeBatchItem: (id) =>
    set((state) => ({
      batchQueue: state.batchQueue.filter((item) => item.id !== id),
    })),
  retryBatchItem: (id) =>
    set((state) => ({
      batchQueue: state.batchQueue.map((item) =>
        item.id === id ? { ...item, status: 'Queued', progress: 0, errorMessage: undefined } : item
      ),
    })),

  addExportRecord: (record) => set((state) => ({ exports: [record, ...state.exports] })),
  addActivity: (item) =>
    set((state) => ({
      activities: [{ ...item, id: `act-${Date.now()}` }, ...state.activities.slice(0, 9)],
    })),

  updateSettings: (patch) => set((state) => ({ settings: { ...state.settings, ...patch } })),

  setQuickSearchOpen: (quickSearchOpen) => set({ quickSearchOpen }),

  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 4000);
  },

  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
