import React, { useEffect, useRef } from 'react';

interface WaveformCanvasProps {
  peaks: number[];
  progress: number; // 0..1
  accentColor?: string;
  zoom?: number;
  onSeek: (ratio: number) => void;
}

export const WaveformCanvas: React.FC<WaveformCanvasProps> = ({
  peaks,
  progress,
  accentColor = '#FFB547',
  zoom = 1,
  onSeek,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = window.devicePixelRatio || 1;
    const width = container.clientWidth * zoom;
    const height = 140;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    if (peaks.length === 0) return;

    const barCount = peaks.length;
    const step = width / barCount;
    const barWidth = Math.max(2, step * 0.62);
    const centerY = height / 2;

    for (let i = 0; i < barCount; i++) {
      const val = peaks[i];
      if (val <= 0) continue;
      const barHeight = val * (height - 16);
      const x = i * step + (step - barWidth) / 2;
      const y = centerY - barHeight / 2;
      const ratio = i / barCount;

      ctx.fillStyle = ratio <= progress ? accentColor : 'rgba(160, 164, 173, 0.35)';
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barHeight, 2);
      ctx.fill();
    }

    // Playhead line
    const playheadX = Math.max(0, Math.min(width, progress * width));
    ctx.strokeStyle = '#F5F5F5';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(playheadX, 4);
    ctx.lineTo(playheadX, height - 4);
    ctx.stroke();
  }, [peaks, progress, accentColor, zoom]);

  const handlePointer = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(ratio);
  };

  return (
    <div ref={containerRef} className="w-full overflow-x-auto py-2">
      <canvas
        ref={canvasRef}
        onClick={handlePointer}
        className="cursor-pointer block"
        aria-label="Interactive audio waveform"
      />
    </div>
  );
};
