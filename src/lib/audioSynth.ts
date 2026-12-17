/**
 * Built-in Ambient Wedding Music Controller
 * Mendukung:
 * 1. Preset instrumen bawaan berbasis Web Audio API (100% bebas error offline/CORS,
 *    langsung berbunyi lembut saat tombol "Buka Undangan" ditekan).
 * 2. URL MP3 eksternal (`https://...`) menggunakan HTMLAudioElement standar.
 */

type PresetKey =
  | "preset:piano-romantis"
  | "preset:gending-jawa"
  | "preset:instrumen-islami";

interface ActiveAudioController {
  play: () => Promise<void>;
  pause: () => void;
  destroy: () => void;
  isPlaying: () => boolean;
}

// Frekuensi nada (Hz) untuk tiga nuansa musik latar pernikahan
const MELODY_SEQUENCES: Record<
  PresetKey,
  {
    tempoMs: number;
    wave: OscillatorType;
    filterFreq: number;
    steps: number[][];
  }
> = {
  // Progresi Cmaj7 - Am7 - Fmaj7 - G6 lembut bergaya piano romantis
  "preset:piano-romantis": {
    tempoMs: 750,
    wave: "triangle",
    filterFreq: 1400,
    steps: [
      [261.63, 329.63, 523.25],
      [392.0],
      [493.88],
      [329.63],
      [220.0, 329.63, 440.0],
      [392.0],
      [523.25],
      [329.63],
      [174.61, 261.63, 349.23],
      [440.0],
      [523.25],
      [349.23],
      [196.0, 293.66, 392.0],
      [440.0],
      [493.88],
      [392.0],
    ],
  },
  // Laras Pelog / Slendro lembut bernuansa gending Jawa klasik
  "preset:gending-jawa": {
    tempoMs: 850,
    wave: "sine",
    filterFreq: 1100,
    steps: [
      [293.66, 440.0],
      [554.37],
      [493.88],
      [440.0],
      [329.63, 659.25],
      [554.37],
      [440.0],
      [329.63],
      [246.94, 493.88],
      [554.37],
      [659.25],
      [554.37],
      [293.66, 440.0],
      [493.88],
      [329.63],
      [293.66],
    ],
  },
  // Harmoni Hijaz / Nahawand akustik harpa teduh Islami
  "preset:instrumen-islami": {
    tempoMs: 800,
    wave: "triangle",
    filterFreq: 1200,
    steps: [
      [293.66, 440.0],
      [523.25],
      [587.33],
      [523.25],
      [349.23, 466.16],
      [440.0],
      [392.0],
      [349.23],
      [329.63, 440.0],
      [523.25],
      [466.16],
      [440.0],
      [293.66, 349.23, 440.0],
      [392.0],
      [349.23],
      [293.66],
    ],
  },
};

export function createWeddingAudioController(
  track: string
): ActiveAudioController {
  if (typeof window === "undefined") {
    return {
      play: async () => {},
      pause: () => {},
      destroy: () => {},
      isPlaying: () => false,
    };
  }

  const isPreset = track.startsWith("preset:");

  if (!isPreset && track.trim()) {
    const audio = new Audio(track);
    audio.loop = true;
    audio.volume = 0.55;
    let playing = false;

    return {
      async play() {
        try {
          await audio.play();
          playing = true;
        } catch {
          playing = false;
        }
      },
      pause() {
        audio.pause();
        playing = false;
      },
      destroy() {
        audio.pause();
        audio.src = "";
        playing = false;
      },
      isPlaying() {
        return playing && !audio.paused;
      },
    };
  }

  // Web Audio API Synthesizer untuk preset bawaan
  const presetKey: PresetKey =
    track in MELODY_SEQUENCES
      ? (track as PresetKey)
      : "preset:piano-romantis";
  const config = MELODY_SEQUENCES[presetKey];

  let ctx: AudioContext | null = null;
  let timer: number | null = null;
  let stepIndex = 0;
  let playing = false;

  const triggerStep = () => {
    if (!ctx || !playing) return;
    const notes = config.steps[stepIndex % config.steps.length];
    stepIndex += 1;

    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = config.wave;
      osc.frequency.setValueAtTime(freq, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(config.filterFreq, now);

      const peakGain = idx === 0 ? 0.065 : 0.045;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 2.15);
    });
  };

  return {
    async play() {
      if (playing) return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!ctx) {
        ctx = new AudioCtx();
      }
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      playing = true;
      triggerStep();
      timer = window.setInterval(triggerStep, config.tempoMs);
    },
    pause() {
      playing = false;
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    },
    destroy() {
      playing = false;
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
      }
    },
    isPlaying() {
      return playing;
    },
  };
}
