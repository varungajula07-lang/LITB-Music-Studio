import React from 'react';
import { motion } from 'framer-motion';
import { Save } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { useStudioStore } from '../../store/useStudioStore';
import { StudioSettings } from '../../types/studio';
import { formatBytes } from '../../utils/formatTime';

export const SettingsPage: React.FC = () => {
  const settings = useStudioStore((s) => s.settings);
  const projects = useStudioStore((s) => s.projects);
  const updateSettings = useStudioStore((s) => s.updateSettings);
  const pushToast = useStudioStore((s) => s.pushToast);
  const sourceBytes = projects.reduce((total, project) => total + project.fileSizeBytes, 0);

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
            Built Around Your Workflow
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-1">Settings</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#A0A4AD]">Current session</span>
          <Button
            leftIcon={<Save className="w-4 h-4" />}
            onClick={() =>
              pushToast({
                title: 'Preferences updated',
                description: 'Preferences updated for this session.',
                variant: 'success',
              })
            }
          >
            Save preferences
          </Button>
        </div>
      </div>

      {/* 2-Column Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          <Card className="p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#F5F5F5]">Profile</h2>
            <div>
              <label className="text-xs text-[#A0A4AD] block mb-1">Full name</label>
              <input
                value={settings.fullName}
                onChange={(e) => updateSettings({ fullName: e.target.value })}
                placeholder="Your name"
                className="w-full rounded-lg bg-[#181A20] border border-white/10 px-3 py-2 text-sm text-[#F5F5F5] focus:outline-none focus:border-[#FFB547]"
              />
            </div>
            <div>
              <label className="text-xs text-[#A0A4AD] block mb-1">Email address</label>
              <input
                value={settings.email}
                onChange={(e) => updateSettings({ email: e.target.value })}
                placeholder="Your email address"
                className="w-full rounded-lg bg-[#181A20] border border-white/10 px-3 py-2 text-sm text-[#F5F5F5] focus:outline-none focus:border-[#FFB547]"
              />
            </div>
          </Card>

          <Card className="p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#F5F5F5]">Appearance</h2>
            <div className="grid grid-cols-2 gap-3">
              {(['graphite', 'system'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateSettings({ appearance: mode })}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    settings.appearance === mode
                      ? 'border-[#FFB547] bg-[#FFB547]/10'
                      : 'border-white/10 bg-[#181A20]'
                  }`}
                >
                  <p className="text-sm font-medium text-[#F5F5F5] capitalize">
                    {mode === 'graphite' ? 'Graphite dark' : 'Follow system'}
                  </p>
                  <p className="text-xs text-[#A0A4AD] mt-0.5">
                    {mode === 'graphite' ? 'Current studio theme' : 'Match OS theme'}
                  </p>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#F5F5F5]">Audio preferences</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#A0A4AD] block mb-1">Sample rate</label>
                <select
                  value={settings.sampleRate}
                  onChange={(e) =>
                    updateSettings({ sampleRate: e.target.value as StudioSettings['sampleRate'] })
                  }
                  className="w-full rounded-lg bg-[#181A20] border border-white/10 px-3 py-2 text-sm text-[#F5F5F5]"
                >
                  <option value="">Choose sample rate</option>
                  <option>44.1 kHz</option>
                  <option>48 kHz</option>
                  <option>96 kHz</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-[#A0A4AD] block mb-1">Playback buffer</label>
                <select
                  value={settings.playbackBuffer}
                  onChange={(e) =>
                    updateSettings({
                      playbackBuffer: e.target.value as StudioSettings['playbackBuffer'],
                    })
                  }
                  className="w-full rounded-lg bg-[#181A20] border border-white/10 px-3 py-2 text-sm text-[#F5F5F5]"
                >
                  <option value="">Choose playback buffer</option>
                  <option>256 samples</option>
                  <option>512 samples</option>
                  <option>1024 samples</option>
                </select>
              </div>
            </div>
            <label className="flex items-center justify-between pt-2 cursor-pointer">
              <span className="text-sm text-[#F5F5F5]">Auto-normalize imports</span>
              <input
                type="checkbox"
                checked={settings.autoNormalizeImports}
                onChange={(e) => updateSettings({ autoNormalizeImports: e.target.checked })}
                className="accent-[#FFB547] w-4 h-4"
              />
            </label>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <Card className="p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#F5F5F5]">Export preferences</h2>
            <div>
              <label className="text-xs text-[#A0A4AD] block mb-1">Default audio format</label>
              <select
                value={settings.defaultAudioFormat}
                onChange={(e) =>
                  updateSettings({
                    defaultAudioFormat: e.target.value as StudioSettings['defaultAudioFormat'],
                  })
                }
                className="w-full rounded-lg bg-[#181A20] border border-white/10 px-3 py-2 text-sm text-[#F5F5F5]"
              >
                <option value="">Choose audio format</option>
                <option>MP3 (320 kbps)</option>
                <option>WAV (24-bit)</option>
                <option>FLAC</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[#A0A4AD] block mb-1">Default video quality</label>
              <select
                value={settings.defaultVideoQuality}
                onChange={(e) =>
                  updateSettings({
                    defaultVideoQuality: e.target.value as StudioSettings['defaultVideoQuality'],
                  })
                }
                className="w-full rounded-lg bg-[#181A20] border border-white/10 px-3 py-2 text-sm text-[#F5F5F5]"
              >
                <option value="">Choose video quality</option>
                <option>1080p HD (16:9)</option>
                <option>4K UHD (16:9)</option>
                <option>1080p Vertical (9:16)</option>
              </select>
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#F5F5F5]">Current workspace</h2>
              <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-[#FFB547]/15 text-[#FFB547]">
                Local
              </span>
            </div>
            <p className="text-xs text-[#A0A4AD]">
              {projects.length} project{projects.length === 1 ? '' : 's'} · {formatBytes(sourceBytes)} of source audio in this session
            </p>
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="text-base font-semibold text-[#F5F5F5]">Notifications</h2>
            {[
              { key: 'notifyExportComplete', label: 'Export complete' },
              { key: 'notifyBatchAlerts', label: 'Batch processing alerts' },
              { key: 'notifyProductUpdates', label: 'Product updates' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between py-1 cursor-pointer"
              >
                <span className="text-sm text-[#F5F5F5]">{item.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(settings[item.key as keyof StudioSettings])}
                  onChange={(e) =>
                    updateSettings({ [item.key]: e.target.checked } as Partial<StudioSettings>)
                  }
                  className="accent-[#FFB547] w-4 h-4"
                />
              </label>
            ))}
          </Card>
        </div>
      </div>
    </motion.div>
  );
};
