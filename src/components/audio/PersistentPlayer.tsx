import React, { useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Volume2,
  VolumeX,
  AudioWaveform,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useStudioStore } from '../../store/useStudioStore';
import { formatTime } from '../../utils/formatTime';

export const PersistentPlayer: React.FC = () => {
  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const isPlaying = useStudioStore((s) => s.isPlaying);
  const currentTime = useStudioStore((s) => s.currentTime);
  const volume = useStudioStore((s) => s.volume);
  const isMuted = useStudioStore((s) => s.isMuted);
  const isLooping = useStudioStore((s) => s.isLooping);
  const isShuffled = useStudioStore((s) => s.isShuffled);

  const togglePlay = useStudioStore((s) => s.togglePlay);
  const setIsPlaying = useStudioStore((s) => s.setIsPlaying);
  const setCurrentTime = useStudioStore((s) => s.setCurrentTime);
  const setVolume = useStudioStore((s) => s.setVolume);
  const toggleMute = useStudioStore((s) => s.toggleMute);
  const toggleLoop = useStudioStore((s) => s.toggleLoop);
  const toggleShuffle = useStudioStore((s) => s.toggleShuffle);
  const setActiveProject = useStudioStore((s) => s.setActiveProject);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeProject = projects.find((p) => p.id === activeProjectId) ?? projects[0];
  const duration = activeProject?.duration ?? 0;

  // Sync HTMLAudioElement when project has a real audioUrl
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
    audio.loop = isLooping;
  }, [volume, isMuted, isLooping]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !activeProject?.audioUrl) return;
    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying, activeProject?.audioUrl, setIsPlaying]);

  // Fallback timer for demo projects without an uploaded audioUrl
  useEffect(() => {
    if (!isPlaying || activeProject?.audioUrl) return;
    const interval = setInterval(() => {
      const state = useStudioStore.getState();
      const next = state.currentTime + 0.25;
      if (next >= duration) {
        if (state.isLooping) {
          state.setCurrentTime(0);
        } else {
          state.setIsPlaying(false);
          state.setCurrentTime(0);
        }
      } else {
        state.setCurrentTime(next);
      }
    }, 250);
    return () => clearInterval(interval);
  }, [isPlaying, activeProject?.audioUrl, duration]);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (audioRef.current && activeProject?.audioUrl) {
      audioRef.current.currentTime = nextTime;
    }
  };

  const handleSkip = (dir: -1 | 1) => {
    if (projects.length === 0) return;
    const idx = projects.findIndex((p) => p.id === activeProject?.id);
    const nextIdx = (idx + dir + projects.length) % projects.length;
    setActiveProject(projects[nextIdx].id);
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <footer className="h-20 shrink-0 border-t border-white/[0.08] bg-[#181A20]/95 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between gap-4 z-30">
      {activeProject?.audioUrl && (
        <audio
          ref={audioRef}
          src={activeProject.audioUrl}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => {
            if (!isLooping) {
              setIsPlaying(false);
              setCurrentTime(0);
            }
          }}
        />
      )}

      {/* Left: Track Info */}
      <div className="flex items-center gap-3 min-w-0 w-1/4">
        <div className="w-10 h-10 rounded-lg bg-[#20232A] border border-white/10 flex items-center justify-center shrink-0">
          <AudioWaveform className="w-5 h-5 text-[#FFB547]" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#F5F5F5] truncate">
            {activeProject?.title ?? 'No track selected'}
          </p>
          <p className="text-xs text-[#A0A4AD] truncate">
            {activeProject ? `${activeProject.artist} · ${activeProject.subtitle}` : 'Upload audio to begin'}
          </p>
        </div>
      </div>

      {/* Center: Transport & Timeline */}
      <div className="flex-1 max-w-xl flex flex-col items-center gap-1.5">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={toggleShuffle}
            className={`transition-colors ${isShuffled ? 'text-[#FFB547]' : 'text-[#A0A4AD] hover:text-[#F5F5F5]'}`}
            aria-label="Shuffle"
          >
            <Shuffle className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleSkip(-1)}
            className="text-[#A0A4AD] hover:text-[#F5F5F5] transition-colors"
            aria-label="Previous track"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={togglePlay}
            className="w-9 h-9 rounded-full bg-gradient-to-r from-[#FFB547] to-[#E58A35] text-[#101114] flex items-center justify-center shadow-amber-glow-sm"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
          </motion.button>
          <button
            type="button"
            onClick={() => handleSkip(1)}
            className="text-[#A0A4AD] hover:text-[#F5F5F5] transition-colors"
            aria-label="Next track"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleLoop}
            className={`transition-colors ${isLooping ? 'text-[#FFB547]' : 'text-[#A0A4AD] hover:text-[#F5F5F5]'}`}
            aria-label="Repeat"
          >
            <Repeat className="w-4 h-4" />
          </button>
        </div>

        <div className="w-full flex items-center gap-2.5 text-[11px] font-mono tabular-nums text-[#A0A4AD]">
          <span className="w-10 text-right">{formatTime(currentTime)}</span>
          <div className="relative flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden group">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#FFB547] to-[#E58A35] rounded-full pointer-events-none"
              style={{ width: `${progressPct}%` }}
            />
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              aria-label="Playback position"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          <span className="w-10">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right: Volume */}
      <div className="hidden sm:flex items-center justify-end gap-2.5 w-1/4">
        <button
          type="button"
          onClick={toggleMute}
          className="text-[#A0A4AD] hover:text-[#F5F5F5] transition-colors"
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={isMuted ? 0 : volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Volume"
          className="w-24 accent-[#FFB547] cursor-pointer"
        />
        <span className="text-xs font-mono tabular-nums text-[#A0A4AD] w-9 text-right">
          {Math.round((isMuted ? 0 : volume) * 100)}%
        </span>
      </div>
    </footer>
  );
};
