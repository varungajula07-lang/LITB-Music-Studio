import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Save,
  ArrowUpRight,
  Upload,
  Play,
  Pause,
  Square,
  Repeat,
  ZoomIn,
  ZoomOut,
  Sparkles,
  ImagePlus,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { WaveformCanvas } from '../../components/waveform/WaveformCanvas';
import { useStudioStore } from '../../store/useStudioStore';
import { analyzeAudioFile } from '../../services/audioAnalyzer';
import { formatBytes, formatTime } from '../../utils/formatTime';
import { VisualCustomization } from '../../types/studio';

const SWATCHES = ['#FFB547', '#E58A35', '#34D399', '#60A5FA', '#F472B6'];

const formatDb = (value: number) => (Number.isFinite(value) ? `${value} dB` : '−∞ dB');

export const MusicStudioPage: React.FC = () => {
  const navigate = useNavigate();
  const audioInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const isPlaying = useStudioStore((s) => s.isPlaying);
  const currentTime = useStudioStore((s) => s.currentTime);
  const volume = useStudioStore((s) => s.volume);
  const isLooping = useStudioStore((s) => s.isLooping);

  const togglePlay = useStudioStore((s) => s.togglePlay);
  const setIsPlaying = useStudioStore((s) => s.setIsPlaying);
  const setCurrentTime = useStudioStore((s) => s.setCurrentTime);
  const toggleLoop = useStudioStore((s) => s.toggleLoop);
  const addProject = useStudioStore((s) => s.addProject);
  const updateProject = useStudioStore((s) => s.updateProject);
  const updateProjectVisuals = useStudioStore((s) => s.updateProjectVisuals);
  const pushToast = useStudioStore((s) => s.pushToast);

  const [zoom, setZoom] = useState(1);
  const [visualTab, setVisualTab] = useState<'Theme' | 'Stickers' | 'Photo'>('Theme');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const project = projects.find((p) => p.id === activeProjectId) ?? projects[0];

  const handleAudioImport = async (file: File) => {
    setIsAnalyzing(true);
    try {
      const analyzed = await analyzeAudioFile(file);
      const audioUrl = URL.createObjectURL(file);
      if (project) {
        updateProject(project.id, {
          fileName: file.name,
          format: file.name.split('.').pop()?.toUpperCase() || 'AUDIO',
          fileSizeBytes: file.size,
          duration: analyzed.duration,
          sampleRate: analyzed.sampleRate,
          channels: analyzed.channels,
          audioUrl,
          peaks: analyzed.peaks,
          loudness: analyzed.loudness,
          markers: analyzed.markers,
        });
      } else {
        const format = file.name.split('.').pop()?.toUpperCase() || 'AUDIO';
        addProject({
          id: `proj-${Date.now()}`,
          title: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '),
          format,
          sampleRate: analyzed.sampleRate,
          channels: analyzed.channels,
          fileSizeBytes: file.size,
          duration: analyzed.duration,
          status: 'Active',
          lastEdited: 'Just now',
          createdAt: 'Today',
          audioUrl,
          fileName: file.name,
          peaks: analyzed.peaks,
          loudness: analyzed.loudness,
          markers: analyzed.markers,
          visuals: {
            theme: 'Amber waves',
            accentColor: '#FFB547',
            stickerOverlay: 'None',
            backgroundPhotoUrl: null,
          },
        });
      }
      setCurrentTime(0);
      setIsPlaying(false);
      pushToast({
        title: project ? 'Audio replaced & analyzed' : 'Audio imported & analyzed',
        description: `${file.name} · ${formatTime(analyzed.duration)}`,
        variant: 'success',
      });
    } catch {
      pushToast({
        title: 'Audio decode failed',
        description: 'Unsupported or corrupted audio file.',
        variant: 'error',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeAgain = async () => {
    if (!project) return;
    setIsAnalyzing(true);
    try {
      const response = await fetch(project.audioUrl);
      if (!response.ok) throw new Error('Unable to read the current audio file.');
      const analyzed = await analyzeAudioFile(await response.blob());
      updateProject(project.id, {
        peaks: analyzed.peaks,
        loudness: analyzed.loudness,
        markers: analyzed.markers,
      });
      pushToast({ title: 'Audio analysis updated', variant: 'success' });
    } catch (error) {
      pushToast({
        title: 'Audio analysis failed',
        description: error instanceof Error ? error.message : 'Unable to analyze this audio file.',
        variant: 'error',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handlePhotoUpload = (file: File) => {
    if (!project) return;
    const url = URL.createObjectURL(file);
    updateProjectVisuals(project.id, { backgroundPhotoUrl: url });
    pushToast({ title: 'Background photo updated', variant: 'success' });
  };

  if (!project) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="space-y-6"
      >
        <input
          ref={audioInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleAudioImport(file);
            e.target.value = '';
          }}
        />
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#FFB547] uppercase">
            The Mixing Room
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-1">Music Studio</h1>
        </div>
        <Card className="p-10 text-center">
          <Upload className="w-9 h-9 text-[#FFB547] mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-[#F5F5F5]">Import an audio file to get started.</h2>
          <p className="text-sm text-[#A0A4AD] mt-2">
            Your waveform and analysis will appear here after the file is loaded.
          </p>
          <Button className="mt-5" onClick={() => audioInputRef.current?.click()}>
            Import Audio
          </Button>
        </Card>
      </motion.div>
    );
  }

  const progress = project.duration > 0 ? currentTime / project.duration : 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      <input
        ref={audioInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleAudioImport(f);
          e.target.value = '';
        }}
      />
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handlePhotoUpload(f);
          e.target.value = '';
        }}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#FFB547] uppercase">
            The Mixing Room
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-1">Music Studio</h1>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            leftIcon={<Save className="w-4 h-4" />}
            onClick={() =>
              pushToast({
                title: 'Project saved',
                  description: `${project.title} changes are in the current workspace session.`,
                variant: 'success',
              })
            }
          >
            Save project
          </Button>
          <Button
            rightIcon={<ArrowUpRight className="w-4 h-4" />}
            onClick={() => navigate('/export')}
          >
            Export audio
          </Button>
        </div>
      </div>

      {/* File Info Bar */}
      <Card className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="px-2 py-0.5 rounded bg-[#FFB547]/15 text-[#FFB547] text-xs font-semibold">
            {project.format}
          </span>
          <div>
            <p className="text-sm font-medium text-[#F5F5F5]">{project.fileName}</p>
            <p className="text-xs text-[#A0A4AD]">
              {project.channels} · {(project.sampleRate / 1000).toFixed(1)} kHz ·{' '}
              {formatBytes(project.fileSizeBytes)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            isLoading={isAnalyzing}
            leftIcon={<Upload className="w-3.5 h-3.5" />}
            onClick={() => audioInputRef.current?.click()}
          >
            Replace audio
          </Button>
        </div>
      </Card>

      {/* Main Waveform Editor */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-[#F5F5F5]">{project.title}</h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase bg-white/10 text-[#A0A4AD]">
              {project.channels}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
              className="p-1.5 rounded-lg bg-white/5 text-[#A0A4AD] hover:text-[#F5F5F5]"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono tabular-nums text-[#A0A4AD] w-12 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
              className="p-1.5 rounded-lg bg-white/5 text-[#A0A4AD] hover:text-[#F5F5F5]"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Section Markers */}
        <div className="flex flex-wrap items-center gap-2">
          {project.markers.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setCurrentTime(m.startTime)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                m.isHook
                  ? 'bg-[#FFB547]/20 text-[#FFB547] border border-[#FFB547]/40'
                  : 'bg-white/5 text-[#A0A4AD] hover:text-[#F5F5F5]'
              }`}
            >
              {m.label} · {formatTime(m.startTime)}
            </button>
          ))}
        </div>

        {/* Waveform Canvas */}
        <div className="rounded-xl bg-[#101114] border border-white/[0.06] px-3 py-2">
          <WaveformCanvas
            peaks={project.peaks}
            progress={progress}
            accentColor={project.visuals.accentColor}
            zoom={zoom}
            onSeek={(ratio) => setCurrentTime(ratio * project.duration)}
          />
        </div>

        {/* Transport Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              leftIcon={
                isPlaying ? (
                  <Pause className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )
              }
              onClick={togglePlay}
            >
              {isPlaying ? 'Pause' : 'Play'}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Square className="w-3.5 h-3.5" />}
              onClick={() => {
                setIsPlaying(false);
                setCurrentTime(0);
              }}
            >
              Stop
            </Button>
            <Button
              size="sm"
              variant={isLooping ? 'primary' : 'ghost'}
              leftIcon={<Repeat className="w-3.5 h-3.5" />}
              onClick={toggleLoop}
            >
              Loop
            </Button>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-[#A0A4AD]">
            <span className="text-[#F5F5F5]">
              {formatTime(currentTime, true)} / {formatTime(project.duration, true)}
            </span>
            <span>Vol {Math.round(volume * 100)}%</span>
          </div>
        </div>
      </Card>

      {/* 3-Column Bottom Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Loudness Analysis */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F5F5F5]">Audio levels</h3>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 rounded-lg bg-[#181A20] border border-white/[0.06]">
              <p className="text-xs text-[#A0A4AD]">RMS level</p>
              <p className="text-lg font-bold font-mono text-[#F5F5F5] mt-0.5">
                {formatDb(project.loudness.rmsDb)}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#181A20] border border-white/[0.06]">
              <p className="text-xs text-[#A0A4AD]">Sample peak</p>
              <p className="text-lg font-bold font-mono text-[#F5F5F5] mt-0.5">
                {formatDb(project.loudness.samplePeakDb)}
              </p>
            </div>
          </div>
        </Card>

        {/* Hook Detection */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F5F5F5]">Hook detection</h3>
            <Sparkles className="w-4 h-4 text-[#FFB547]" />
          </div>
          <div className="space-y-2.5">
            {project.markers
              .filter((m) => m.isHook)
              .map((hook, idx) => (
                <button
                  key={hook.id}
                  type="button"
                  onClick={() => setCurrentTime(hook.startTime)}
                  className="w-full flex items-center justify-between p-3 rounded-lg bg-[#181A20] border border-white/[0.06] hover:border-[#FFB547]/40 text-left transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-[#F5F5F5]">
                      0{idx + 1} Chorus / {hook.label}
                    </p>
                    <p className="text-xs font-mono text-[#A0A4AD] mt-0.5">
                      {formatTime(hook.startTime)} – {formatTime(hook.endTime)}
                    </p>
                  </div>
                </button>
              ))}
            {!project.markers.some((marker) => marker.isHook) && (
              <p className="rounded-lg bg-[#181A20] border border-white/[0.06] p-3 text-xs text-[#A0A4AD]">
                No high-energy section detected.
              </p>
            )}
          </div>
          <Button
            variant="secondary"
            size="sm"
            className="w-full"
            isLoading={isAnalyzing}
            onClick={() => void handleAnalyzeAgain()}
          >
            Analyze again
          </Button>
        </Card>

        {/* Make it yours (Visual Customization) */}
        <Card className="p-5 space-y-4">
          <h3 className="text-base font-semibold text-[#F5F5F5]">Make it yours</h3>
          <div className="flex gap-1 p-1 rounded-lg bg-[#181A20]">
            {(['Theme', 'Stickers', 'Photo'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setVisualTab(tab)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  visualTab === tab
                    ? 'bg-[#20232A] text-[#FFB547]'
                    : 'text-[#A0A4AD] hover:text-[#F5F5F5]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {visualTab === 'Theme' && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-[#A0A4AD] block mb-1.5">Visual theme</label>
                <select
                  value={project.visuals.theme}
                  onChange={(e) =>
                    updateProjectVisuals(project.id, {
                      theme: e.target.value as VisualCustomization['theme'],
                    })
                  }
                  className="w-full rounded-lg bg-[#181A20] border border-white/10 px-3 py-2 text-sm text-[#F5F5F5] focus:outline-none focus:border-[#FFB547]"
                >
                  <option>Amber waves</option>
                  <option>Midnight pulse</option>
                  <option>Solar flare</option>
                  <option>Graphite minimal</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-[#A0A4AD] block mb-1.5">Accent color</label>
                <div className="flex items-center gap-2.5">
                  {SWATCHES.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => updateProjectVisuals(project.id, { accentColor: color })}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        project.visuals.accentColor === color
                          ? 'border-white scale-110'
                          : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                      aria-label={`Select color ${color}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {visualTab === 'Stickers' && (
            <div>
              <label className="text-xs text-[#A0A4AD] block mb-1.5">Sticker overlay</label>
              <select
                value={project.visuals.stickerOverlay}
                onChange={(e) =>
                  updateProjectVisuals(project.id, {
                    stickerOverlay: e.target.value as VisualCustomization['stickerOverlay'],
                  })
                }
                className="w-full rounded-lg bg-[#181A20] border border-white/10 px-3 py-2 text-sm text-[#F5F5F5] focus:outline-none focus:border-[#FFB547]"
              >
                <option>None</option>
                <option>Studio badge</option>
                <option>Vinyl grain</option>
                <option>Equalizer bars</option>
              </select>
            </div>
          )}

          {visualTab === 'Photo' && (
            <div className="space-y-3">
              <Button
                variant="secondary"
                className="w-full"
                leftIcon={<ImagePlus className="w-4 h-4" />}
                onClick={() => photoInputRef.current?.click()}
              >
                Add background photo
              </Button>
              {project.visuals.backgroundPhotoUrl && (
                <img
                  src={project.visuals.backgroundPhotoUrl}
                  alt="Custom background"
                  className="w-full h-20 object-cover rounded-lg border border-white/10"
                />
              )}
            </div>
          )}
        </Card>
      </div>
    </motion.div>
  );
};
