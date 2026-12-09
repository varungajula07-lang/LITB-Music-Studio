import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Download, Music, Video, Play, CheckCircle2, Upload } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { useStudioStore } from '../../store/useStudioStore';
import { exportProjectToMp3 } from '../../services/mp3Exporter';
import { exportProjectToVideo } from '../../services/mp4Exporter';
import { formatBytes } from '../../utils/formatTime';

export const ExportCenterPage: React.FC = () => {
  const navigate = useNavigate();
  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const exportsList = useStudioStore((s) => s.exports);
  const setActiveProject = useStudioStore((s) => s.setActiveProject);
  const setIsPlaying = useStudioStore((s) => s.setIsPlaying);
  const addExportRecord = useStudioStore((s) => s.addExportRecord);
  const addActivity = useStudioStore((s) => s.addActivity);
  const pushToast = useStudioStore((s) => s.pushToast);

  const [bitrate, setBitrate] = useState(320);
  const [mp3Quality, setMp3Quality] = useState('Highest');
  const [sampleRate, setSampleRate] = useState(44100);
  const [resolution, setResolution] = useState<'1080p HD' | '720p' | '4K UHD'>('1080p HD');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [isExportingMp3, setIsExportingMp3] = useState(false);
  const [isExportingMp4, setIsExportingMp4] = useState(false);

  const project = projects.find((p) => p.id === activeProjectId) ?? projects[0];

  const triggerDownload = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return url;
  };

  const handleExportMp3 = async () => {
    if (!project) return;
    setIsExportingMp3(true);
    try {
      const blob = await exportProjectToMp3(
        project.audioUrl,
        bitrate,
        sampleRate
      );
      const fileName = `${project.title.replace(/\s+/g, '_')}_${bitrate}kbps.mp3`;
      const downloadUrl = triggerDownload(blob, fileName);

      addExportRecord({
        id: `exp-${Date.now()}`,
        fileName,
        projectTitle: project.title,
        format: 'MP3',
        qualityLabel: `${bitrate} kbps · ${(sampleRate / 1000).toFixed(1)} kHz`,
        sizeBytes: blob.size,
        createdAt: 'Just now',
        status: 'Completed',
        downloadUrl,
      });
      addActivity({
        title: 'MP3 exported',
        detail: `${fileName} (${formatBytes(blob.size)})`,
        timestamp: 'Just now',
        type: 'success',
      });
      pushToast({
        title: 'MP3 export complete',
        description: `${fileName} (${formatBytes(blob.size)}) downloaded.`,
        variant: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'MP3 export failed',
        description: err instanceof Error ? err.message : 'Unable to encode MP3.',
        variant: 'error',
      });
    } finally {
      setIsExportingMp3(false);
    }
  };

  const handleExportMp4 = async () => {
    if (!project) return;
    setIsExportingMp4(true);
    try {
      const { blob, extension } = await exportProjectToVideo(project, resolution);
      const fileName = `${project.title.replace(/\s+/g, '_')}_${resolution.replace(/\s+/g, '')}.${extension}`;
      const downloadUrl = triggerDownload(blob, fileName);

      addExportRecord({
        id: `exp-${Date.now()}`,
        fileName,
        projectTitle: project.title,
        format: 'MP4',
        qualityLabel: `${resolution} · ${aspectRatio}`,
        sizeBytes: blob.size,
        createdAt: 'Just now',
        status: 'Completed',
        downloadUrl,
      });
      addActivity({
        title: 'Video exported',
        detail: `${fileName} (${formatBytes(blob.size)})`,
        timestamp: 'Just now',
        type: 'success',
      });
      pushToast({
        title: 'Video export complete',
        description: `${fileName} (${formatBytes(blob.size)}) downloaded.`,
        variant: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'Video export failed',
        description: err instanceof Error ? err.message : 'Unable to render video.',
        variant: 'error',
      });
    } finally {
      setIsExportingMp4(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#FFB547] uppercase">
            The Final Touch
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-1">Export Center</h1>
        </div>
        {project && <select
          value={project.id}
          onChange={(e) => setActiveProject(e.target.value)}
          className="rounded-lg bg-[#20232A] border border-white/10 px-3.5 py-2 text-sm text-[#F5F5F5] focus:outline-none focus:border-[#FFB547]"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>}
      </div>

      {/* 2-Column Export Cards */}
      {project ? <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MP3 Card */}
        <Card className="p-6 space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-semibold tracking-[0.16em] text-[#FFB547] uppercase">
                Audio Export
              </span>
              <h2 className="text-xl font-bold text-[#F5F5F5] mt-1">MP3</h2>
              <p className="text-xs text-[#A0A4AD] mt-0.5">Studio sound. Everywhere.</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#FFB547]/15 flex items-center justify-center text-[#FFB547]">
              <Music className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-[#A0A4AD] block mb-1">Bitrate</label>
              <select
                value={bitrate}
                onChange={(e) => setBitrate(Number(e.target.value))}
                className="w-full rounded-lg bg-[#181A20] border border-white/10 px-2.5 py-2 text-xs text-[#F5F5F5]"
              >
                <option value={320}>320 kbps</option>
                <option value={256}>256 kbps</option>
                <option value={192}>192 kbps</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[#A0A4AD] block mb-1">Quality</label>
              <select
                value={mp3Quality}
                onChange={(e) => setMp3Quality(e.target.value)}
                className="w-full rounded-lg bg-[#181A20] border border-white/10 px-2.5 py-2 text-xs text-[#F5F5F5]"
              >
                <option>Highest</option>
                <option>Balanced</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[#A0A4AD] block mb-1">Sample rate</label>
              <select
                value={sampleRate}
                onChange={(e) => setSampleRate(Number(e.target.value))}
                className="w-full rounded-lg bg-[#181A20] border border-white/10 px-2.5 py-2 text-xs text-[#F5F5F5]"
              >
                <option value={44100}>44.1 kHz</option>
                <option value={48000}>48.0 kHz</option>
              </select>
            </div>
          </div>

          <Button
            className="w-full"
            isLoading={isExportingMp3}
            leftIcon={<Download className="w-4 h-4" />}
            onClick={handleExportMp3}
          >
            Export MP3
          </Button>
        </Card>

        {/* MP4 Card */}
        <Card className="p-6 space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-semibold tracking-[0.16em] text-[#FFB547] uppercase">
                Video Export
              </span>
              <h2 className="text-xl font-bold text-[#F5F5F5] mt-1">MP4</h2>
              <p className="text-xs text-[#A0A4AD] mt-0.5">Your sound, in motion.</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#FFB547]/15 flex items-center justify-center text-[#FFB547]">
              <Video className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-[#A0A4AD] block mb-1">Resolution</label>
              <select
                value={resolution}
                onChange={(e) => setResolution(e.target.value as '1080p HD' | '720p' | '4K UHD')}
                className="w-full rounded-lg bg-[#181A20] border border-white/10 px-2.5 py-2 text-xs text-[#F5F5F5]"
              >
                <option>1080p HD</option>
                <option>720p</option>
                <option>4K UHD</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[#A0A4AD] block mb-1">Background</label>
              <div className="rounded-lg bg-[#181A20] border border-white/10 px-2.5 py-2 text-xs text-[#F5F5F5] truncate">
                {project.visuals.theme}
              </div>
            </div>
            <div>
              <label className="text-xs text-[#A0A4AD] block mb-1">Aspect ratio</label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                className="w-full rounded-lg bg-[#181A20] border border-white/10 px-2.5 py-2 text-xs text-[#F5F5F5]"
              >
                <option>16:9</option>
                <option>9:16</option>
                <option>1:1</option>
              </select>
            </div>
          </div>

          <Button
            className="w-full"
            isLoading={isExportingMp4}
            leftIcon={<Download className="w-4 h-4" />}
            onClick={handleExportMp4}
          >
            Export MP4
          </Button>
        </Card>
      </div>

      {/* Preview Card */}
      <Card className="p-5 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-36 h-20 rounded-xl bg-[#101114] border border-white/10 p-3 flex flex-col justify-between shrink-0">
            <span className="text-[9px] font-bold tracking-widest text-[#FFB547]">
              LITB / {project.title.toUpperCase()}
            </span>
            <div className="flex items-end gap-0.5 h-8">
              {project.peaks.slice(0, 24).map((p, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-full"
                  style={{
                    height: `${p * 100}%`,
                    backgroundColor: project.visuals.accentColor,
                  }}
                />
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#F5F5F5]">Ready for your audience.</h3>
            <p className="text-xs text-[#A0A4AD] mt-1">
              {project.fileName}
            </p>
          </div>
        </div>
        <Button
          variant="secondary"
          leftIcon={<Play className="w-4 h-4 fill-current" />}
          onClick={() => {
            setActiveProject(project.id);
            setIsPlaying(true);
          }}
        >
          Play preview
        </Button>
      </Card>
      </> : (
        <Card className="p-10 text-center">
          <Upload className="w-9 h-9 text-[#FFB547] mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-[#F5F5F5]">No project is ready to export.</h2>
          <p className="text-sm text-[#A0A4AD] mt-2">Import an audio file to create your first project.</p>
          <Button className="mt-5" onClick={() => navigate('/studio')}>
            Import Audio
          </Button>
        </Card>
      )}

      {/* Recent Exports */}
      <Card className="p-5">
        <h3 className="text-base font-semibold text-[#F5F5F5] mb-4">Recent exports</h3>
        {exportsList.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#A0A4AD]">No exports yet.</p>
        ) : <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-[#A0A4AD]">
                <th className="pb-2.5 font-medium">File</th>
                <th className="pb-2.5 font-medium">Format / Quality</th>
                <th className="pb-2.5 font-medium">Date</th>
                <th className="pb-2.5 font-medium">Status</th>
                <th className="pb-2.5 font-medium text-right">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {exportsList.map((exp) => (
                <tr key={exp.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-3 font-medium text-[#F5F5F5]">{exp.fileName}</td>
                  <td className="py-3 pr-3 text-xs text-[#A0A4AD]">{exp.qualityLabel}</td>
                  <td className="py-3 pr-3 text-xs text-[#A0A4AD]">{exp.createdAt}</td>
                  <td className="py-3 pr-3">
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {exp.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {exp.downloadUrl ? (
                      <a
                        href={exp.downloadUrl}
                        download={exp.fileName}
                        className="text-xs font-medium text-[#FFB547] hover:text-[#E58A35]"
                      >
                        Download ↓
                      </a>
                    ) : (
                      <span className="text-xs text-[#A0A4AD]">Archived</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>}
      </Card>
    </motion.div>
  );
};
