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

function generateDecorativePeaks(seed: number, count = 160): number[] {
  const peaks: number[] = [];
  for (let i = 0; i < count; i++) {
    const wave = Math.sin(i * 0.18 + seed) * 0.3 + Math.cos(i * 0.07 + seed * 2) * 0.25;
    const val = Math.min(0.96, Math.max(0.12, 0.5 + wave));
    peaks.push(Number(val.toFixed(3)));
  }
  return peaks;
}

const INITIAL_PROJECTS: StudioProject[] = [
  {
    id: 'proj-midnight-drive',
    title: 'Midnight Drive',
    subtitle: 'Master v3',
    artist: 'Alex Morgan',
    format: 'WAV',
    sampleRate: 44100,
    bitDepth: 24,
    channels: 'Stereo',
    fileSizeBytes: 39216742,
    duration: 222,
    bpm: 120,
    musicalKey: 'A minor',
    status: 'Active',
    lastEdited: '2 hours ago',
    createdAt: 'Nov 28, 2026',
    audioUrl: null,
    fileName: 'Midnight_Drive_Master_v3.wav',
    peaks: generateDecorativePeaks(1),
    loudness: {
      integratedLufs: -14.0,
      truePeakDb: -1.0,
      rmsDb: -16.2,
      dynamicRangeDb: 9.4,
      isStreamingReady: true,
    },
    markers: [
      { id: 'm1', label: 'INTRO', startTime: 0, endTime: 24 },
      { id: 'm2', label: 'VERSE 01', startTime: 24, endTime: 58 },
      { id: 'm3', label: 'HOOK 01', startTime: 58, endTime: 86, isHook: true, confidence: 96 },
      { id: 'm4', label: 'VERSE 02', startTime: 86, endTime: 132 },
      { id: 'm5', label: 'HOOK 02', startTime: 132, endTime: 160, isHook: true, confidence: 93 },
      { id: 'm6', label: 'OUTRO', startTime: 160, endTime: 222 },
    ],
    visuals: {
      theme: 'Amber waves',
      accentColor: '#FFB547',
      stickerOverlay: 'None',
      backgroundPhotoUrl: null,
    },
  },
  {
    id: 'proj-golden-hour',
    title: 'Golden Hour',
    subtitle: 'Synthwave Mix',
    artist: 'Alex Morgan',
    format: 'WAV',
    sampleRate: 48000,
    bitDepth: 24,
    channels: 'Stereo',
    fileSizeBytes: 42800000,
    duration: 204,
    bpm: 112,
    musicalKey: 'F major',
    status: 'Exported',
    lastEdited: 'Yesterday',
    createdAt: 'Nov 24, 2026',
    audioUrl: null,
    fileName: 'Golden_Hour_Mix.wav',
    peaks: generateDecorativePeaks(2.4),
    loudness: {
      integratedLufs: -13.8,
      truePeakDb: -1.1,
      rmsDb: -15.9,
      dynamicRangeDb: 8.8,
      isStreamingReady: true,
    },
    markers: [
      { id: 'm1', label: 'INTRO', startTime: 0, endTime: 20 },
      { id: 'm2', label: 'HOOK 01', startTime: 48, endTime: 78, isHook: true, confidence: 92 },
    ],
    visuals: {
      theme: 'Solar flare',
      accentColor: '#E58A35',
      stickerOverlay: 'Studio badge',
      backgroundPhotoUrl: null,
    },
  },
  {
    id: 'proj-city-lights',
    title: 'City Lights',
    subtitle: 'Lo-Fi Edit',
    artist: 'Alex Morgan',
    format: 'FLAC',
    sampleRate: 44100,
    bitDepth: 24,
    channels: 'Stereo',
    fileSizeBytes: 28400000,
    duration: 185,
    bpm: 94,
    musicalKey: 'D minor',
    status: 'Draft',
    lastEdited: '3 days ago',
    createdAt: 'Nov 19, 2026',
    audioUrl: null,
    fileName: 'City_Lights_LoFi.flac',
    peaks: generateDecorativePeaks(4.1),
    loudness: {
      integratedLufs: -15.2,
      truePeakDb: -1.4,
      rmsDb: -17.5,
      dynamicRangeDb: 10.1,
      isStreamingReady: true,
    },
    markers: [{ id: 'm1', label: 'HOOK 01', startTime: 42, endTime: 70, isHook: true, confidence: 89 }],
    visuals: {
      theme: 'Midnight pulse',
      accentColor: '#FFB547',
      stickerOverlay: 'Vinyl grain',
      backgroundPhotoUrl: null,
    },
  },
  {
    id: 'proj-sunday-sessions',
    title: 'Sunday Sessions',
    subtitle: 'Acoustic Demo',
    artist: 'Alex Morgan',
    format: 'MP3',
    sampleRate: 44100,
    bitDepth: 16,
    channels: 'Stereo',
    fileSizeBytes: 9400000,
    duration: 245,
    bpm: 88,
    musicalKey: 'G major',
    status: 'Exported',
    lastEdited: 'Nov 20, 2026',
    createdAt: 'Nov 15, 2026',
    audioUrl: null,
    fileName: 'Sunday_Sessions.mp3',
    peaks: generateDecorativePeaks(5.7),
    loudness: {
      integratedLufs: -14.5,
      truePeakDb: -1.2,
      rmsDb: -16.8,
      dynamicRangeDb: 11.2,
      isStreamingReady: true,
    },
    markers: [{ id: 'm1', label: 'HOOK 01', startTime: 62, endTime: 94, isHook: true, confidence: 91 }],
    visuals: {
      theme: 'Graphite minimal',
      accentColor: '#FFB547',
      stickerOverlay: 'None',
      backgroundPhotoUrl: null,
    },
  },
];

const INITIAL_BATCH_QUEUE: BatchQueueItem[] = [
  {
    id: 'b-1',
    fileName: 'Midnight_Drive_Master_v3.wav',
    format: 'WAV → MP3',
    duration: 222,
    sizeBytes: 39216742,
    progress: 100,
    status: 'Completed',
  },
  {
    id: 'b-2',
    fileName: 'Golden_Hour_Mix.wav',
    format: 'WAV → MP3',
    duration: 204,
    sizeBytes: 42800000,
    progress: 100,
    status: 'Completed',
  },
  {
    id: 'b-3',
    fileName: 'City_Lights_LoFi.flac',
    format: 'FLAC → MP3',
    duration: 185,
    sizeBytes: 28400000,
    progress: 64,
    status: 'Processing',
  },
  {
    id: 'b-4',
    fileName: 'Afterglow_Stems_Final.wav',
    format: 'WAV → MP3',
    duration: 198,
    sizeBytes: 35100000,
    progress: 0,
    status: 'Queued',
  },
  {
    id: 'b-5',
    fileName: 'Corrupted_Take_02.aiff',
    format: 'AIFF → MP3',
    duration: 142,
    sizeBytes: 19200000,
    progress: 38,
    status: 'Failed',
    errorMessage: 'Header checksum mismatch while decoding AIFF frame.',
  },
];

const INITIAL_EXPORTS: ExportRecord[] = [
  {
    id: 'exp-1',
    fileName: 'Midnight_Drive_320kbps.mp3',
    projectTitle: 'Midnight Drive',
    format: 'MP3',
    qualityLabel: '320 kbps · 44.1 kHz',
    sizeBytes: 9332326,
    createdAt: 'Today, 8:42 PM',
    status: 'Completed',
  },
  {
    id: 'exp-2',
    fileName: 'Golden_Hour_1080p.mp4',
    projectTitle: 'Golden Hour',
    format: 'MP4',
    qualityLabel: '1080p HD · 16:9',
    sizeBytes: 88290099,
    createdAt: 'Yesterday',
    status: 'Completed',
  },
];

const INITIAL_ACTIVITIES: ActivityItem[] = [
  { id: 'act-1', title: 'Export complete', detail: 'Midnight_Drive_320kbps.mp3 ready', timestamp: '18m ago', type: 'success' },
  { id: 'act-2', title: 'Batch processed', detail: '2 tracks normalized to -14 LUFS', timestamp: '2h ago', type: 'info' },
  { id: 'act-3', title: 'Project saved', detail: 'Midnight Drive · Master v3', timestamp: '2h ago', type: 'info' },
  { id: 'act-4', title: 'All systems operational', detail: 'Web Audio engine ready', timestamp: 'Just now', type: 'success' },
];

const INITIAL_SETTINGS: StudioSettings = {
  fullName: 'Alex Morgan',
  email: 'alex.morgan@litbstudio.io',
  appearance: 'graphite',
  visualTheme: 'Amber waves',
  outputDevice: 'System Default (Studio Monitors)',
  sampleRate: '44.1 kHz',
  playbackBuffer: '512 samples',
  autoNormalizeImports: true,
  defaultAudioFormat: 'MP3 (320 kbps)',
  defaultVideoQuality: '1080p HD (16:9)',
  saveLocation: 'Downloads / LITB Exports',
  notifyExportComplete: true,
  notifyBatchAlerts: true,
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
  projects: INITIAL_PROJECTS,
  activeProjectId: INITIAL_PROJECTS[0].id,
  batchQueue: INITIAL_BATCH_QUEUE,
  exports: INITIAL_EXPORTS,
  activities: INITIAL_ACTIVITIES,
  settings: INITIAL_SETTINGS,
  toasts: [],
  quickSearchOpen: false,

  isPlaying: false,
  currentTime: 84.8,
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
      return { projects: remaining, activeProjectId: nextActive };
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
        item.id === id ? { ...item, status: 'Processing', progress: 15, errorMessage: undefined } : item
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
