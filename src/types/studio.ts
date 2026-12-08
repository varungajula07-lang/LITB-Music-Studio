export type ScreenRoute =
  | '/'
  | '/studio'
  | '/batch'
  | '/export'
  | '/projects'
  | '/settings';

export type ProjectStatus = 'Active' | 'Exported' | 'Draft' | 'Archived';

export interface SectionMarker {
  id: string;
  label: string;
  startTime: number;
  endTime: number;
  isHook?: boolean;
  confidence?: number;
}

export interface LoudnessMetrics {
  integratedLufs: number;
  truePeakDb: number;
  rmsDb: number;
  dynamicRangeDb: number;
  isStreamingReady: boolean;
}

export interface VisualCustomization {
  theme: 'Amber waves' | 'Midnight pulse' | 'Solar flare' | 'Graphite minimal';
  accentColor: string;
  stickerOverlay: 'None' | 'Studio badge' | 'Vinyl grain' | 'Equalizer bars';
  backgroundPhotoUrl: string | null;
}

export interface StudioProject {
  id: string;
  title: string;
  subtitle: string;
  artist: string;
  format: 'WAV' | 'MP3' | 'FLAC' | 'AIFF';
  sampleRate: number;
  bitDepth: number;
  channels: 'Stereo' | 'Mono';
  fileSizeBytes: number;
  duration: number;
  bpm: number;
  musicalKey: string;
  status: ProjectStatus;
  lastEdited: string;
  createdAt: string;
  audioUrl: string | null;
  fileName: string;
  peaks: number[];
  loudness: LoudnessMetrics;
  markers: SectionMarker[];
  visuals: VisualCustomization;
}

export type BatchStatus = 'Completed' | 'Processing' | 'Queued' | 'Failed';

export interface BatchQueueItem {
  id: string;
  fileName: string;
  format: string;
  duration: number;
  sizeBytes: number;
  progress: number;
  status: BatchStatus;
  errorMessage?: string;
  file?: File;
}

export interface ExportRecord {
  id: string;
  fileName: string;
  projectTitle: string;
  format: 'MP3' | 'MP4';
  qualityLabel: string;
  sizeBytes: number;
  createdAt: string;
  status: 'Completed' | 'Failed';
  downloadUrl?: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  type: 'success' | 'info' | 'warning';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info';
}

export interface StudioSettings {
  fullName: string;
  email: string;
  appearance: 'graphite' | 'system';
  visualTheme: VisualCustomization['theme'];
  outputDevice: string;
  sampleRate: '44.1 kHz' | '48 kHz' | '96 kHz';
  playbackBuffer: '256 samples' | '512 samples' | '1024 samples';
  autoNormalizeImports: boolean;
  defaultAudioFormat: 'MP3 (320 kbps)' | 'WAV (24-bit)' | 'FLAC';
  defaultVideoQuality: '1080p HD (16:9)' | '4K UHD (16:9)' | '1080p Vertical (9:16)';
  saveLocation: string;
  notifyExportComplete: boolean;
  notifyBatchAlerts: boolean;
  notifyProductUpdates: boolean;
}
