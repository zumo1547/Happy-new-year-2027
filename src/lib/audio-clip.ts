const MAX_CLIP_SECONDS = 30;

export async function exportAudioSegment(file: File, startSeconds: number, endSeconds: number) {
  const context = new AudioContext();
  try {
    const decoded = await context.decodeAudioData(await file.arrayBuffer());
    const start = Math.max(0, Math.min(startSeconds, Math.max(0, decoded.duration - 0.05)));
    const seconds = Math.min(MAX_CLIP_SECONDS, Math.max(0.1, endSeconds - start), decoded.duration - start);
    if (!Number.isFinite(seconds) || seconds <= 0) throw new Error("Invalid audio selection");
    const sampleRate = Math.min(decoded.sampleRate, 32000);
    const channels = Math.min(decoded.numberOfChannels, 2);
    const frameCount = Math.max(1, Math.ceil(seconds * sampleRate));
    const offline = new OfflineAudioContext(channels, frameCount, sampleRate);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0, start, seconds);
    const rendered = await offline.startRendering();
    return encodeWav(rendered);
  } finally {
    await context.close();
  }
}

function encodeWav(audio: AudioBuffer) {
  const channels = Math.min(audio.numberOfChannels, 2);
  const frameCount = audio.length;
  const bytesPerSample = 2;
  const dataLength = frameCount * channels * bytesPerSample;
  const bytes = new ArrayBuffer(44 + dataLength);
  const view = new DataView(bytes);
  const writeText = (offset: number, value: string) => {
    for (let index = 0; index < value.length; index++) view.setUint8(offset + index, value.charCodeAt(index));
  };
  writeText(0, "RIFF");
  view.setUint32(4, 36 + dataLength, true);
  writeText(8, "WAVE");
  writeText(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, audio.sampleRate, true);
  view.setUint32(28, audio.sampleRate * channels * bytesPerSample, true);
  view.setUint16(32, channels * bytesPerSample, true);
  view.setUint16(34, bytesPerSample * 8, true);
  writeText(36, "data");
  view.setUint32(40, dataLength, true);
  const channelData = Array.from({ length: channels }, (_, channel) => audio.getChannelData(channel));
  let offset = 44;
  for (let frame = 0; frame < frameCount; frame++) {
    for (let channel = 0; channel < channels; channel++) {
      const value = Math.max(-1, Math.min(1, channelData[channel][frame]));
      view.setInt16(offset, value < 0 ? value * 32768 : value * 32767, true);
      offset += bytesPerSample;
    }
  }
  return new File([bytes], "new-year-song-clip.wav", { type: "audio/wav" });
}
