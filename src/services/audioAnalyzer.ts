import { LoudnessMetrics, SectionMarker } from '../types/studio';

export interface AnalyzedAudioResult {
  duration: number;
  sampleRate: number;
  channels: 'Stereo' | 'Mono';
  peaks: number[];
  loudness: LoudnessMetrics;
  markers: SectionMarker[];
}

export async function analyzeAudioFile(file: Blob, barCount = 160): Promise<AnalyzedAudioResult> {
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();

  try {
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    const duration = audioBuffer.duration;
    const sampleRate = audioBuffer.sampleRate;
    const channels: 'Stereo' | 'Mono' = audioBuffer.numberOfChannels > 1 ? 'Stereo' : 'Mono';

    const channelData = Array.from({ length: audioBuffer.numberOfChannels }, (_, index) =>
      audioBuffer.getChannelData(index)
    );
    const frameCount = audioBuffer.length;
    const totalSamples = frameCount * channelData.length;

    const peaks: number[] = [];
    let sumSquares = 0;
    let maxPeak = 0;

    for (const samples of channelData) {
      for (let i = 0; i < samples.length; i++) {
        const sample = samples[i];
        const abs = Math.abs(sample);
        if (abs > maxPeak) maxPeak = abs;
        sumSquares += sample * sample;
      }
    }

    for (let b = 0; b < barCount; b++) {
      const start = Math.floor((b * frameCount) / barCount);
      const end = Math.floor(((b + 1) * frameCount) / barCount);
      let blockMax = 0;
      for (const samples of channelData) {
        for (let i = start; i < end; i++) {
          const abs = Math.abs(samples[i]);
          if (abs > blockMax) blockMax = abs;
        }
      }
      peaks.push(Number(Math.min(1, blockMax).toFixed(3)));
    }

    const rms = Math.sqrt(sumSquares / Math.max(1, totalSamples));
    const rmsDb = rms > 0 ? Number((20 * Math.log10(rms)).toFixed(1)) : Number.NEGATIVE_INFINITY;
    const samplePeakDb =
      maxPeak > 0 ? Number((20 * Math.log10(maxPeak)).toFixed(1)) : Number.NEGATIVE_INFINITY;
    const markers = detectSectionsFromPeaks(peaks, duration);

    return {
      duration,
      sampleRate,
      channels,
      peaks,
      loudness: {
        rmsDb,
        samplePeakDb,
      },
      markers,
    };
  } finally {
    await ctx.close();
  }
}

function detectSectionsFromPeaks(peaks: number[], duration: number): SectionMarker[] {
  if (duration <= 0 || peaks.length === 0 || peaks.every((peak) => peak === 0)) {
    return [];
  }

  const windowBars = Math.max(4, Math.floor(peaks.length * 0.12));
  let bestIdx = Math.floor(peaks.length * 0.25);
  let bestEnergy = -1;

  for (let i = Math.floor(peaks.length * 0.15); i < peaks.length - windowBars; i++) {
    let energy = 0;
    for (let j = 0; j < windowBars; j++) {
      energy += peaks[i + j];
    }
    if (energy > bestEnergy) {
      bestEnergy = energy;
      bestIdx = i;
    }
  }

  const hook1Start = Math.round((bestIdx / peaks.length) * duration);
  const hook1End = Math.min(Math.round(duration), hook1Start + Math.max(12, Math.round(duration * 0.14)));

  const markers: SectionMarker[] = [
    { id: 'm-intro', label: 'INTRO', startTime: 0, endTime: Math.min(hook1Start, Math.round(duration * 0.15)) },
    {
      id: 'm-hook-1',
      label: 'HOOK 01',
      startTime: hook1Start,
      endTime: hook1End,
      isHook: true,
    },
  ];

  if (duration > 40) {
    const outroStart = Math.round(duration * 0.85);
    markers.push({
      id: 'm-outro',
      label: 'OUTRO',
      startTime: outroStart,
      endTime: Math.round(duration),
    });
  }

  return markers;
}
