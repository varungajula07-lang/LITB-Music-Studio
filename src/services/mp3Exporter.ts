import { Mp3Encoder } from '@breezystack/lamejs';

export async function exportProjectToMp3(
  audioUrl: string | null,
  peaks: number[],
  duration: number,
  bitrateKbps = 320,
  sampleRate = 44100
): Promise<Blob> {
  const targetRate = sampleRate;
  let leftSamples: Int16Array;

  if (audioUrl) {
    const resp = await fetch(audioUrl);
    const arrayBuf = await resp.arrayBuffer();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    try {
      const decoded = await ctx.decodeAudioData(arrayBuf);
      const floatData = decoded.getChannelData(0);
      leftSamples = new Int16Array(floatData.length);
      for (let i = 0; i < floatData.length; i++) {
        const s = Math.max(-1, Math.min(1, floatData[i]));
        leftSamples[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
    } finally {
      await ctx.close();
    }
  } else {
    // Generate a clean 2-second synthesized preview tone from project peaks when no file is uploaded
    const previewSeconds = Math.min(2, Math.max(1, duration));
    const totalSamples = Math.floor(targetRate * previewSeconds);
    leftSamples = new Int16Array(totalSamples);
    for (let i = 0; i < totalSamples; i++) {
      const peakIdx = Math.floor((i / totalSamples) * Math.max(1, peaks.length));
      const amp = (peaks[peakIdx] ?? 0.3) * 0.25;
      const sample = Math.sin((2 * Math.PI * 220 * i) / targetRate) * amp;
      leftSamples[i] = sample * 0x7fff;
    }
  }

  const encoder = new Mp3Encoder(1, targetRate, bitrateKbps);
  const mp3Chunks: BlobPart[] = [];
  const blockSize = 1152;

  for (let i = 0; i < leftSamples.length; i += blockSize) {
    const chunk = leftSamples.subarray(i, i + blockSize);
    const mp3buf = encoder.encodeBuffer(chunk);
    if (mp3buf.length > 0) {
      mp3Chunks.push(new Uint8Array(mp3buf));
    }
  }

  const endBuf = encoder.flush();
  if (endBuf.length > 0) {
    mp3Chunks.push(new Uint8Array(endBuf));
  }

  const blob = new Blob(mp3Chunks, { type: 'audio/mp3' });
  if (blob.size === 0) {
    throw new Error('Generated MP3 file is empty.');
  }
  return blob;
}
