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

type Note = { freq: number; type: OscillatorType; delay: number; dur: number; vol?: number };

const playSequence = (notes: Note[]) => {
  notes.forEach(n => setTimeout(() => playTone(n.freq, n.type, n.dur, n.vol ?? 0.08), n.delay));
};

export const playAnimalSound = (emoji: string) => {
  try {
    switch (emoji) {
      case '🐧': // Pinguino - chirrido agudo
        playSequence([
          { freq: 1400, type: 'sine', delay: 0, dur: 0.08 },
          { freq: 1600, type: 'sine', delay: 80, dur: 0.1 },
          { freq: 1200, type: 'sine', delay: 190, dur: 0.12 },
        ]);
        break;
      case '🐶': // Perrito - ladrido
        playSequence([
          { freq: 220, type: 'square', delay: 0, dur: 0.1, vol: 0.12 },
          { freq: 180, type: 'square', delay: 90, dur: 0.15, vol: 0.1 },
        ]);
        break;
      case '🐱': // Gatito - miau
        playSequence([
          { freq: 700, type: 'sine', delay: 0, dur: 0.15 },
          { freq: 900, type: 'sine', delay: 120, dur: 0.2 },
          { freq: 650, type: 'sine', delay: 300, dur: 0.18 },
        ]);
        break;
      case '🐼': // Panda - gruñido suave
        playSequence([
          { freq: 150, type: 'sawtooth', delay: 0, dur: 0.25, vol: 0.07 },
          { freq: 130, type: 'sawtooth', delay: 200, dur: 0.2, vol: 0.06 },
        ]);
        break;
      case '🐻': // Osito - gruñido grave
        playSequence([
          { freq: 120, type: 'sawtooth', delay: 0, dur: 0.3, vol: 0.1 },
          { freq: 100, type: 'sawtooth', delay: 250, dur: 0.25, vol: 0.08 },
        ]);
        break;
      case '🐰': // Conejito - sonido timido suave
        playSequence([
          { freq: 1100, type: 'triangle', delay: 0, dur: 0.08 },
          { freq: 1300, type: 'triangle', delay: 100, dur: 0.08 },
        ]);
        break;
      case '🦊': // Zorrito - ladrido agudo
        playSequence([
          { freq: 350, type: 'square', delay: 0, dur: 0.08, vol: 0.09 },
          { freq: 420, type: 'square', delay: 80, dur: 0.08, vol: 0.09 },
          { freq: 300, type: 'square', delay: 160, dur: 0.12, vol: 0.07 },
        ]);
        break;
      case '🐸': // Ranita - croac
        playSequence([
          { freq: 200, type: 'square', delay: 0, dur: 0.1, vol: 0.1 },
          { freq: 250, type: 'square', delay: 90, dur: 0.08, vol: 0.1 },
          { freq: 200, type: 'square', delay: 170, dur: 0.1, vol: 0.08 },
        ]);
        break;
      case '🐨': // Koala - gruñido ronco profundo
        playSequence([
          { freq: 90, type: 'sawtooth', delay: 0, dur: 0.4, vol: 0.09 },
          { freq: 80, type: 'sawtooth', delay: 350, dur: 0.3, vol: 0.07 },
        ]);
        break;
      case '🦆': // Patito - cuac
        playSequence([
          { freq: 500, type: 'square', delay: 0, dur: 0.12, vol: 0.1 },
          { freq: 400, type: 'square', delay: 100, dur: 0.15, vol: 0.09 },
        ]);
        break;
      case '🦋': // Mariposa - magico y suave
        playSequence([
          { freq: 1800, type: 'triangle', delay: 0, dur: 0.12, vol: 0.04 },
          { freq: 2000, type: 'triangle', delay: 100, dur: 0.12, vol: 0.04 },
          { freq: 1600, type: 'triangle', delay: 200, dur: 0.15, vol: 0.04 },
          { freq: 2200, type: 'triangle', delay: 320, dur: 0.1, vol: 0.03 },
        ]);
        break;
      case '🐮': // Vaquita - mugido
        playSequence([
          { freq: 160, type: 'sawtooth', delay: 0, dur: 0.4, vol: 0.1 },
          { freq: 140, type: 'sawtooth', delay: 300, dur: 0.5, vol: 0.09 },
        ]);
        break;
      default:
        playTone(800, 'sine', 0.1, 0.05);
    }
  } catch (e) {
    console.error('Animal sound failed', e);
  }
};

