let audioCtx: AudioContext | null = null;

const initAudio = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
};

const playTone = (frequency: number, type: OscillatorType, duration: number, volume = 0.1) => {
  try {
    const ctx = initAudio();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);

    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    console.error('Audio play failed', e);
  }
};

export const playPop = () => {
  playTone(800, 'sine', 0.1, 0.05);
};

export const playDing = () => {
  playTone(1200, 'triangle', 0.3, 0.05);
  setTimeout(() => playTone(1800, 'sine', 0.5, 0.03), 100);
};

export const playTada = () => {
  playTone(400, 'square', 0.2, 0.05);
  setTimeout(() => playTone(500, 'square', 0.2, 0.05), 150);
  setTimeout(() => playTone(600, 'square', 0.4, 0.05), 300);
};

export const playFever = () => {
  playTone(400, 'sawtooth', 0.2, 0.05);
  setTimeout(() => playTone(600, 'sawtooth', 0.2, 0.05), 100);
  setTimeout(() => playTone(800, 'sawtooth', 0.4, 0.05), 200);
};
