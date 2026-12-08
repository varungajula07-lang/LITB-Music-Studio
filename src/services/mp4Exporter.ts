import { StudioProject } from '../types/studio';

export async function exportProjectToVideo(
  project: StudioProject,
  resolution: '1080p HD' | '720p' | '4K UHD'
): Promise<{ blob: Blob; extension: string }> {
  const width = resolution === '4K UHD' ? 1920 : resolution === '1080p HD' ? 1280 : 854;
  const height = resolution === '4K UHD' ? 1080 : resolution === '1080p HD' ? 720 : 480;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  const stream = canvas.captureStream(30);
  const mimeType = MediaRecorder.isTypeSupported('video/mp4')
    ? 'video/mp4'
    : MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';

  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks: BlobPart[] = [];

  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const renderPromise = new Promise<{ blob: Blob; extension: string }>((resolve, reject) => {
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      if (blob.size === 0) {
        reject(new Error('Exported video is empty.'));
        return;
      }
      resolve({ blob, extension: mimeType.includes('mp4') ? 'mp4' : 'webm' });
    };
    recorder.onerror = () => reject(new Error('MediaRecorder failed during video export.'));
  });

  recorder.start();

  // Render a 2-second animated waveform visual card
  const totalFrames = 60;
  for (let frame = 0; frame < totalFrames; frame++) {
    ctx.fillStyle = '#101114';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#FFB547';
    ctx.font = `bold ${Math.round(width * 0.025)}px Inter, sans-serif`;
    ctx.fillText('LITB MUSIC STUDIO', width * 0.06, height * 0.14);

    ctx.fillStyle = '#F5F5F5';
    ctx.font = `bold ${Math.round(width * 0.045)}px Inter, sans-serif`;
    ctx.fillText(project.title, width * 0.06, height * 0.24);

    const barCount = 48;
    const barW = (width * 0.88) / barCount;
    for (let i = 0; i < barCount; i++) {
      const peak = project.peaks[i % project.peaks.length] ?? 0.4;
      const pulse = 0.85 + 0.15 * Math.sin(frame * 0.2 + i * 0.4);
      const h = Math.max(12, peak * pulse * (height * 0.42));
      ctx.fillStyle = i / barCount <= frame / totalFrames ? project.visuals.accentColor : '#2A2E37';
      ctx.fillRect(width * 0.06 + i * barW, height * 0.62 - h / 2, barW * 0.65, h);
    }

    await new Promise((r) => setTimeout(r, 33));
  }

  recorder.stop();
  return renderPromise;
}
