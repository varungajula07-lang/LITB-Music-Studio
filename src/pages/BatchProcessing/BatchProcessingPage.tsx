import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  UploadCloud,
  Plus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  RotateCcw,
  Trash2,
  Pause,
  Download,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { ProgressBar } from '../../components/common/ProgressBar';
import { useStudioStore } from '../../store/useStudioStore';
import { formatBytes, formatTime } from '../../utils/formatTime';

export const BatchProcessingPage: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const batchQueue = useStudioStore((s) => s.batchQueue);
  const addBatchFiles = useStudioStore((s) => s.addBatchFiles);
  const removeBatchItem = useStudioStore((s) => s.removeBatchItem);
  const retryBatchItem = useStudioStore((s) => s.retryBatchItem);
  const updateBatchItem = useStudioStore((s) => s.updateBatchItem);
  const pushToast = useStudioStore((s) => s.pushToast);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const newItems = Array.from(files).map((file, idx) => ({
      id: `b-${Date.now()}-${idx}`,
      fileName: file.name,
      format: `${file.name.split('.').pop()?.toUpperCase() || 'AUDIO'} → MP3`,
      duration: 180,
      sizeBytes: file.size,
      progress: 0,
      status: 'Queued' as const,
      file,
    }));
    addBatchFiles(newItems);
    pushToast({
      title: `Added ${newItems.length} file(s) to queue`,
      variant: 'success',
    });

    // Simulate queue progression for newly added files
    newItems.forEach((item, idx) => {
      setTimeout(() => {
        updateBatchItem(item.id, { status: 'Processing', progress: 45 });
        setTimeout(() => {
          updateBatchItem(item.id, { status: 'Completed', progress: 100 });
        }, 1400);
      }, 600 * (idx + 1));
    });
  };

  const completedCount = batchQueue.filter((i) => i.status === 'Completed').length;
  const processingCount = batchQueue.filter((i) => i.status === 'Processing').length;
  const failedCount = batchQueue.filter((i) => i.status === 'Failed').length;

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
        multiple
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#FFB547] uppercase">
            More Tracks. Less Repetition.
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-1">
            Batch Processing
          </h1>
        </div>
        <Button
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => fileInputRef.current?.click()}
        >
          Add files
        </Button>
      </div>

      {/* Drag and Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
          isDragging
            ? 'border-[#FFB547] bg-[#FFB547]/10'
            : 'border-white/15 bg-[#181A20]/60 hover:border-white/25'
        }`}
      >
        <UploadCloud className="w-10 h-10 text-[#FFB547] mx-auto mb-3" />
        <p className="text-base font-semibold text-[#F5F5F5]">Drop your audio files here</p>
        <p className="text-xs text-[#A0A4AD] mt-1">
          WAV, MP3, FLAC or AIFF · Up to 500 MB per file
        </p>
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
            Browse files
          </Button>
        </div>
      </div>

      {/* Status Summary Bar */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
        <span className="px-3 py-1.5 rounded-lg bg-[#20232A] border border-white/[0.08] text-[#F5F5F5]">
          {String(batchQueue.length).padStart(2, '0')} files in queue
        </span>
        <span className="px-3 py-1.5 rounded-lg bg-emerald-400/10 text-emerald-400">
          {String(completedCount).padStart(2, '0')} completed
        </span>
        <span className="px-3 py-1.5 rounded-lg bg-[#FFB547]/10 text-[#FFB547]">
          {String(processingCount).padStart(2, '0')} processing
        </span>
        {failedCount > 0 && (
          <span className="px-3 py-1.5 rounded-lg bg-red-400/10 text-red-400">
            {String(failedCount).padStart(2, '0')} needs attention
          </span>
        )}
      </div>

      {/* Processing Queue Table */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-[#F5F5F5]">Processing queue</h2>
          <span className="text-xs text-[#A0A4AD]">Normalize -14 LUFS · WAV → MP3</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-[#A0A4AD]">
                <th className="pb-3 font-medium">File Name</th>
                <th className="pb-3 font-medium">Format</th>
                <th className="pb-3 font-medium">Duration</th>
                <th className="pb-3 font-medium">Size</th>
                <th className="pb-3 font-medium w-40">Progress</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {batchQueue.map((item) => (
                <React.Fragment key={item.id}>
                  <tr className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-3 font-medium text-[#F5F5F5]">{item.fileName}</td>
                    <td className="py-3 pr-3 text-xs text-[#A0A4AD]">{item.format}</td>
                    <td className="py-3 pr-3 text-xs font-mono text-[#A0A4AD]">
                      {formatTime(item.duration)}
                    </td>
                    <td className="py-3 pr-3 text-xs text-[#A0A4AD]">
                      {formatBytes(item.sizeBytes)}
                    </td>
                    <td className="py-3 pr-3">
                      <ProgressBar
                        value={item.progress}
                        variant={
                          item.status === 'Completed'
                            ? 'success'
                            : item.status === 'Failed'
                            ? 'danger'
                            : 'amber'
                        }
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          item.status === 'Completed'
                            ? 'text-emerald-400'
                            : item.status === 'Processing'
                            ? 'text-[#FFB547]'
                            : item.status === 'Failed'
                            ? 'text-red-400'
                            : 'text-[#A0A4AD]'
                        }`}
                      >
                        {item.status === 'Completed' && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {item.status === 'Processing' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        {item.status === 'Queued' && <Clock className="w-3.5 h-3.5" />}
                        {item.status === 'Failed' && <AlertCircle className="w-3.5 h-3.5" />}
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {item.status === 'Failed' && (
                          <button
                            type="button"
                            onClick={() => retryBatchItem(item.id)}
                            className="p-1.5 rounded-lg text-[#FFB547] hover:bg-[#FFB547]/10"
                            title="Retry"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeBatchItem(item.id)}
                          className="p-1.5 rounded-lg text-[#A0A4AD] hover:text-red-400 hover:bg-red-400/10"
                          title="Remove"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {item.status === 'Failed' && item.errorMessage && (
                    <tr>
                      <td colSpan={7} className="pb-3">
                        <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2 text-xs text-red-300 flex items-center justify-between">
                          <span>{item.errorMessage}</span>
                          <button
                            type="button"
                            onClick={() => retryBatchItem(item.id)}
                            className="font-semibold text-red-200 underline ml-4"
                          >
                            Retry now
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 mt-4 border-t border-white/[0.08]">
          <span className="text-xs text-[#A0A4AD]">Estimated time remaining: 01:42</span>
          <div className="flex items-center gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Pause className="w-3.5 h-3.5" />}
              onClick={() => pushToast({ title: 'Queue paused', variant: 'info' })}
            >
              Pause all
            </Button>
            <Button
              size="sm"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              onClick={() =>
                pushToast({
                  title: 'Completed files ready',
                  description: `${completedCount} normalized MP3 files packaged.`,
                  variant: 'success',
                })
              }
            >
              Download completed
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};
