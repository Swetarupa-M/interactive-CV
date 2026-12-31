const FILES = ["purr", "fireside", "whales", "stream", "night", "train", "drops", "pond"] as const;
type FileId = (typeof FILES)[number];
export type SoundId = "none" | FileId | "rain" | "waves" | "pink" | "brown" | "chimes";

interface Sound { id: SoundId; label: string; about: string; sleep?: boolean }

export const sounds: Sound[] = [
  { id: "none", label: "No sound", about: "Silent" },
  { id: "purr", label: "Cat purr", about: "Low and close", sleep: true },
  { id: "whales", label: "Whale song", about: "Slow, deep and far away", sleep: true },
  { id: "waves", label: "Slow waves", about: "In and out", sleep: true },
  { id: "rain", label: "Rain on leaves", about: "Steady, light", sleep: true },
  { id: "drops", label: "Water drops", about: "Slow, with space between", sleep: true },
  { id: "pond", label: "Rain on a pond", about: "Soft plinks up close", sleep: true },
  { id: "stream", label: "Forest stream", about: "Water over stones" },
  { id: "night", label: "Summer night", about: "Distant crickets", sleep: true },
  { id: "train", label: "Night train", about: "Muffled, rhythmic", sleep: true },
  { id: "fireside", label: "Fireside", about: "Soft embers" },
  { id: "pink", label: "Pink noise", about: "Even, like steady rainfall", sleep: true },
  { id: "brown", label: "Brown noise", about: "Deeper, covers chatter", sleep: true },
  { id: "chimes", label: "Wandering chimes", about: "Sparse, never repeats" },
];

const isFile = (id: SoundId): id is FileId => (FILES as readonly string[]).includes(id);

const FADE = 1.5;
const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25]; // C major pentatonic: no clashing notes

let ctx: AudioContext | null = null;
let master: GainNode;
let volume = 0.5;
let current: { id: SoundId; stop: () => void; fade: GainNode } | null = null;
let request = 0;

function audio(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = volume;
    const limiter = ctx.createDynamicsCompressor(); // nothing can jump out suddenly
    limiter.threshold.value = -18;
    limiter.ratio.value = 12;
    master.connect(limiter).connect(ctx.destination);
  }
  void ctx.resume();
  return ctx;
}

/** Blends the tail into the start so a loop has no click or gap. */
function seamless(ac: AudioContext, input: Float32Array, rate: number, seconds: number): AudioBuffer {
  const seam = Math.floor(rate * seconds);
  const length = input.length - seam;
  const buffer = ac.createBuffer(1, length, rate);
  const out = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    const t = i / seam;
    out[i] = t < 1 ? input[i] * Math.sqrt(t) + input[length + i] * Math.sqrt(1 - t) : input[i];
  }
  return buffer;
}

function noise(ac: AudioContext, brown: boolean): AudioBuffer {
  const raw = new Float32Array(ac.sampleRate * 13);
  let last = 0;
  for (let i = 0; i < raw.length; i++) {
    const white = Math.random() * 2 - 1;
    last = brown ? (last + 0.02 * white) / 1.02 : white;
    raw[i] = brown ? last * 1.5 : last * 0.5;
  }
  return seamless(ac, raw, ac.sampleRate, 1);
}

/** Equal energy in every octave (Paul Kellet's filter). */
function pinkNoise(ac: AudioContext): AudioBuffer {
  const raw = new Float32Array(ac.sampleRate * 13);
  let [a, b, c] = [0, 0, 0];
  for (let i = 0; i < raw.length; i++) {
    const white = Math.random() * 2 - 1;
    a = 0.99765 * a + white * 0.099046;
    b = 0.963 * b + white * 0.2965164;
    c = 0.57 * c + white * 1.0526913;
    raw[i] = (a + b + c + white * 0.1848) * 0.06;
  }
  return seamless(ac, raw, ac.sampleRate, 1);
}

function loop(ac: AudioContext, buffer: AudioBuffer, out: AudioNode): () => void {
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  src.connect(out);
  src.start();
  return () => src.stop();
}

function filter(ac: AudioContext, type: BiquadFilterType, frequency: number): BiquadFilterNode {
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = frequency;
  return f;
}

function note(ac: AudioContext, out: AudioNode, frequency: number, level: number, length: number, delay = 0): void {
  const at = ac.currentTime + delay;
  [1, 2.01].forEach((ratio, i) => {
    const osc = ac.createOscillator();
    const env = ac.createGain();
    osc.frequency.value = frequency * ratio;
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(level / (i * 4 + 1), at + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, at + length / (i + 1));
    osc.connect(env).connect(out);
    osc.start(at);
    osc.stop(at + length + 0.1);
  });
}

function repeatedly(minMs: number, maxMs: number, fn: () => void): () => void {
  let timer = 0;
  const next = () => {
    timer = window.setTimeout(() => {
      fn();
      next();
    }, minMs + Math.random() * (maxMs - minMs));
  };
  next();
  return () => clearTimeout(timer);
}

async function build(id: SoundId, ac: AudioContext, out: AudioNode): Promise<() => void> {
  if (isFile(id)) {
    const res = await fetch(`./sounds/${id}.mp3`);
    if (!res.ok) throw new Error(`Sound ${id} is unavailable`);
    const file = await ac.decodeAudioData(await res.arrayBuffer());
    return loop(ac, seamless(ac, file.getChannelData(0), file.sampleRate, 2), out);
  }
  switch (id) {
    case "pink":
      return loop(ac, pinkNoise(ac), out);
    case "brown":
      return loop(ac, noise(ac, true), out);
    case "waves": {
      const tone = filter(ac, "lowpass", 700);
      const swell = ac.createGain();
      const lfo = ac.createOscillator();
      const depth = ac.createGain();
      swell.gain.value = 0.55;
      depth.gain.value = 0.4;
      lfo.frequency.value = 0.1; // one wave every ten seconds, the pace of a slow breath
      lfo.connect(depth).connect(swell.gain);
      lfo.start();
      tone.connect(swell).connect(out);
      const stop = loop(ac, noise(ac, true), tone);
      return () => {
        stop();
        lfo.stop();
      };
    }
    case "rain": {
      const high = filter(ac, "highpass", 900);
      const low = filter(ac, "lowpass", 5200);
      const level = ac.createGain();
      level.gain.value = 0.22;
      high.connect(low).connect(level).connect(out);
      const stop = loop(ac, noise(ac, false), high);
      const drops = repeatedly(500, 2200, () => note(ac, out, 700 + Math.random() * 500, 0.03, 0.25));
      return () => {
        stop();
        drops();
      };
    }
    case "chimes": {
      let step = 2;
      const play = () => {
        step = Math.min(SCALE.length - 1, Math.max(0, step + Math.floor(Math.random() * 3) - 1));
        note(ac, out, SCALE[step], 0.22, 4);
      };
      play();
      return repeatedly(2200, 4800, play);
    }
    default:
      return () => {};
  }
}

/** Must first be called from a tap: browsers only allow sound after one. */
export async function playSound(id: SoundId): Promise<void> {
  if (current?.id === id) {
    void ctx?.resume();
    return;
  }
  const mine = ++request;
  current?.stop();
  current = null;
  if (id === "none") return;
  const ac = audio();
  const fade = ac.createGain();
  fade.gain.value = 0;
  fade.connect(master);
  const stopSource = await build(id, ac, fade);
  if (mine !== request) return stopSource();
  fade.gain.setValueAtTime(0, ac.currentTime);
  fade.gain.linearRampToValueAtTime(1, ac.currentTime + FADE);
  current = {
    id,
    fade,
    stop: () => {
      fade.gain.cancelScheduledValues(ac.currentTime);
      fade.gain.setTargetAtTime(0, ac.currentTime, FADE / 4);
      setTimeout(() => {
        stopSource();
        fade.disconnect();
      }, FADE * 1500);
    },
  };
}

/** Fades the sound away by itself. Runs on the audio clock, so it holds even when the screen sleeps. */
export function sleepAfter(minutes: number): void {
  if (!ctx || !current) return;
  const { gain } = current.fade;
  const now = ctx.currentTime;
  gain.cancelScheduledValues(now);
  gain.setTargetAtTime(1, now, FADE / 3);
  if (minutes === 0) return;
  const end = now + minutes * 60;
  const tail = Math.min(300, minutes * 20);
  gain.setValueAtTime(1, end - tail);
  gain.linearRampToValueAtTime(0, end);
}

export function setVolume(v: number): void {
  volume = v;
  if (ctx) master.gain.setTargetAtTime(v, ctx.currentTime, 0.1);
}

export function chime(kind: "begin" | "finish"): void {
  const ac = audio();
  const notes = kind === "begin" ? [SCALE[0], SCALE[3]] : [SCALE[3], SCALE[2], SCALE[0]];
  notes.forEach((f, i) => note(ac, master, f, 0.2, 3.5, i * 0.45));
}

/** One water drop: a tone that slides up as the bubble closes, then a smaller one after it. */
export function plip(): void {
  const ac = audio();
  const base = 420 + Math.random() * 260;
  for (const [wait, pitch, level] of [[0.02, 1, 0.34], [0.13, 1.5, 0.12], [0.3, 1.02, 0.06]]) {
    const at = ac.currentTime + wait, osc = ac.createOscillator(), gain = ac.createGain();
    osc.frequency.setValueAtTime(base * pitch, at);
    osc.frequency.exponentialRampToValueAtTime(base * pitch * 2.1, at + 0.09);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0005, at + 0.22);
    osc.connect(gain).connect(master);
    osc.start(at);
    osc.stop(at + 0.25);
  }
}

const BASS = [65.41, 73.42, 82.41, 98, 110]; // the same scale, two octaves down
let bass: { voices: Array<{ osc: OscillatorNode; ratio: number }>; out: GainNode; began: number } | null = null;

const bassNote = (x: number) => BASS[Math.min(BASS.length - 1, Math.max(0, Math.floor(x * BASS.length)))];

/** `x` runs from 0 (left, deepest) to 1 (right). */
export function bassStart(x: number): void {
  bassStop();
  const ac = audio();
  const out = ac.createGain();
  const tone = filter(ac, "lowpass", 160);
  const at = ac.currentTime;
  out.gain.setValueAtTime(0, at);
  out.gain.setTargetAtTime(0.55, at, 0.22);
  tone.frequency.setTargetAtTime(520, at, 1.6); // warms up the longer you hold
  tone.connect(out).connect(master);
  // Small speakers can't play the lowest tone, so the quieter upper ones carry it.
  const voices = [[1, 0.6], [2, 0.3], [3.003, 0.12]].map(([ratio, level]) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.frequency.value = bassNote(x) * ratio;
    gain.gain.value = level;
    osc.connect(gain).connect(tone);
    osc.start(at);
    return { osc, ratio };
  });
  bass = { voices, out, began: at };
}

export function bassMove(x: number): void {
  if (!ctx || !bass) return;
  for (const { osc, ratio } of bass.voices) osc.frequency.setTargetAtTime(bassNote(x) * ratio, ctx.currentTime, 0.12);
}

/** Phones only unlock sound when a finger lifts, so a first quick tap still gives a short note here. */
export function bassStop(): void {
  if (!bass) return;
  const ac = audio();
  const at = Math.max(ac.currentTime, bass.began + 0.4);
  bass.out.gain.setTargetAtTime(0, at, 0.35);
  bass.voices.forEach(({ osc }) => osc.stop(at + 2.5));
  bass = null;
}
