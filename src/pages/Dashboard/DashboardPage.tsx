import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  Play,
  Upload,
  FolderOpen,
  Clock,
  Download,
  HardDrive,
  MoreHorizontal,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { useStudioStore } from '../../store/useStudioStore';
import { analyzeAudioFile } from '../../services/audioAnalyzer';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const exportsList = useStudioStore((s) => s.exports);
  const activities = useStudioStore((s) => s.activities);
  const fullName = useStudioStore((s) => s.settings.fullName);
  const setActiveProject = useStudioStore((s) => s.setActiveProject);
  const addProject = useStudioStore((s) => s.addProject);
  const addActivity = useStudioStore((s) => s.addActivity);
  const pushToast = useStudioStore((s) => s.pushToast);

  const firstName = fullName.split(' ')[0] || 'Alex';
  const activeProject = projects.find((p) => p.id === activeProjectId) ?? projects[0];

  const handleImportAudio = async (file: File) => {
    try {
      const analyzed = await analyzeAudioFile(file);
      const ext = file.name.split('.').pop()?.toUpperCase();
      const format =
        ext === 'WAV' || ext === 'MP3' || ext === 'FLAC' || ext === 'AIFF' ? ext : 'WAV';
      const title = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      const audioUrl = URL.createObjectURL(file);

      addProject({
        id: `proj-${Date.now()}`,
        title,
        subtitle: 'Imported Master',
        artist: fullName,
        format,
        sampleRate: analyzed.sampleRate,
        bitDepth: 24,
        channels: analyzed.channels,
        fileSizeBytes: file.size,
        duration: analyzed.duration,
        bpm: 120,
        musicalKey: 'C minor',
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
      addActivity({
        title: 'Audio imported',
        detail: `${file.name} analyzed (${analyzed.loudness.integratedLufs} LUFS)`,
        timestamp: 'Just now',
        type: 'success',
      });
      pushToast({
        title: 'Audio imported & analyzed',
        description: `${file.name} is ready in Music Studio.`,
        variant: 'success',
      });
      navigate('/studio');
    } catch {
      pushToast({
        title: 'Could not decode audio',
        description: 'Please select a valid WAV, MP3, FLAC, or AIFF file.',
        variant: 'error',
      });
    }
  };

  const stats = [
    { label: 'Total projects', value: String(projects.length), sub: 'Active workspace', icon: FolderOpen },
    { label: 'Audio processed', value: '18.6 hrs', sub: 'Across all sessions', icon: Clock },
    { label: 'Exports created', value: String(exportsList.length + 140), sub: '98% success rate', icon: Download },
    { label: 'Storage used', value: '18.4 GB', sub: 'of 50 GB available', icon: HardDrive },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleImportAudio(file);
          e.target.value = '';
        }}
      />

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#FFB547] uppercase">
            Your Creative Workspace
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-1">
            Good evening, {firstName}.
          </h1>
        </div>
        <Button
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => fileInputRef.current?.click()}
        >
          New project
        </Button>
      </div>

      {/* Hero Card */}
      <Card className="p-6 relative overflow-hidden bg-gradient-to-br from-[#20232A] via-[#20232A] to-[#262A33]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#FFB547] uppercase">
              <Sparkles className="w-3 h-3" /> Pick up where you left off
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#F5F5F5]">
              A little closer to your next great sound.
            </h2>
            {activeProject && (
              <p className="text-sm text-[#A0A4AD]">
                <span className="text-[#F5F5F5] font-medium">{activeProject.title}</span> ·{' '}
                {activeProject.subtitle} · Last edited {activeProject.lastEdited}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                leftIcon={<Play className="w-4 h-4 fill-current" />}
                onClick={() => navigate('/studio')}
              >
                Resume session
              </Button>
              <Button
                variant="secondary"
                leftIcon={<Upload className="w-4 h-4" />}
                onClick={() => fileInputRef.current?.click()}
              >
                Import audio
              </Button>
            </div>
          </div>

          {/* Decorative Amber Waveform */}
          <div className="hidden md:flex items-end gap-1 h-24 px-4 opacity-85">
            {(activeProject?.peaks.slice(0, 36) ?? []).map((peak, i) => (
              <div
                key={i}
                className="w-1.5 rounded-full bg-gradient-to-t from-[#E58A35] to-[#FFB547]"
                style={{ height: `${Math.max(16, peak * 100)}%` }}
              />
            ))}
          </div>
        </div>
      </Card>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} interactive className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#A0A4AD]">{stat.label}</span>
                <Icon className="w-4 h-4 text-[#FFB547]" />
              </div>
              <div className="text-2xl font-bold text-[#F5F5F5] mt-2 tabular-nums">
                {stat.value}
              </div>
              <p className="text-xs text-[#A0A4AD] mt-1">{stat.sub}</p>
            </Card>
          );
        })}
      </div>

      {/* Lower 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects Table */}
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-[#F5F5F5]">Recent projects</h3>
            <button
              onClick={() => navigate('/projects')}
              className="text-xs font-medium text-[#FFB547] hover:text-[#E58A35] transition-colors"
            >
              View all
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-[#A0A4AD]">
                  <th className="pb-2.5 font-medium">Project</th>
                  <th className="pb-2.5 font-medium">Modified</th>
                  <th className="pb-2.5 font-medium">Status</th>
                  <th className="pb-2.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {projects.slice(0, 4).map((project) => (
                  <tr
                    key={project.id}
                    onClick={() => {
                      setActiveProject(project.id);
                      navigate('/studio');
                    }}
                    className="hover:bg-white/[0.03] cursor-pointer transition-colors"
                  >
                    <td className="py-3 pr-3">
                      <p className="font-medium text-[#F5F5F5]">{project.title}</p>
                      <p className="text-xs text-[#A0A4AD]">{project.subtitle}</p>
                    </td>
                    <td className="py-3 pr-3 text-xs text-[#A0A4AD]">{project.lastEdited}</td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          project.status === 'Active'
                            ? 'bg-[#FFB547]/15 text-[#FFB547]'
                            : project.status === 'Exported'
                            ? 'bg-emerald-400/15 text-emerald-400'
                            : 'bg-white/10 text-[#A0A4AD]'
                        }`}
                      >
                        {project.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveProject(project.id);
                          navigate('/studio');
                        }}
                        className="p-1.5 rounded-lg text-[#A0A4AD] hover:text-[#F5F5F5] hover:bg-white/5"
                        aria-label={`Open ${project.title}`}
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Studio Activity Feed */}
        <Card className="p-5">
          <h3 className="text-base font-semibold text-[#F5F5F5] mb-4">Studio activity</h3>
          <div className="space-y-4">
            {activities.slice(0, 4).map((act) => (
              <div key={act.id} className="flex items-start gap-3">
                <CheckCircle2
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    act.type === 'success' ? 'text-emerald-400' : 'text-[#FFB547]'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#F5F5F5]">{act.title}</p>
                  <p className="text-xs text-[#A0A4AD] truncate">{act.detail}</p>
                </div>
                <span className="text-[11px] text-[#A0A4AD]/70 shrink-0">{act.timestamp}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Footer Metadata */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 text-xs text-[#A0A4AD]/80 border-t border-white/[0.06]">
        <span className="uppercase tracking-[0.16em] text-[10px] font-semibold">
          Local Workspace
        </span>
        <span>All changes saved · Synced just now</span>
      </div>
    </motion.div>
  );
};
