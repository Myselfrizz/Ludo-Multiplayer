// =====================================================================
//  SOUNDS
//  Put your own audio files in:   client/public/sounds/
//  Then list their names below. If an event has several files, one is picked at random
//  each time (great for meme sounds). Missing files are skipped; if none exist for an
//  event, a built-in synthesized sound plays instead.
// =====================================================================
export type SoundName = "step" | "roll" | "capture" | "home";

export const SOUND_FILES: Record<SoundName, string[]> = {
  step: ["step.mp3"],                       // every square a token moves forward
  roll: ["roll.mp3"],                       // dice rolling
  capture: ["capture.mp3", "fahhh.mp3"],    // you cut an opponent's token (add more names to randomise)
  home: ["home.mp3"],                       // a token reaches home
};
const VOLUME: Record<SoundName, number> = { step: 0.5, roll: 0.8, capture: 1, home: 0.9 };

// ---------------------------------------------------------------------
let ctx: AudioContext | null = null;
let muted = localStorage.getItem("ludo_muted") === "1";

export const isMuted = () => muted;
export function toggleMute() {
  muted = !muted;
  localStorage.setItem("ludo_muted", muted ? "1" : "0");
  return muted;
}

function ac() {
  if (!ctx) {
    const W = window as unknown as { webkitAudioContext?: typeof AudioContext };
    ctx = new (window.AudioContext || W.webkitAudioContext!)();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol = 0.25, slideTo?: number) {
  const c = ac();
  const t0 = c.currentTime + start;
  const o = c.createOscillator();
  const g = c.createGain();
  const lp = c.createBiquadFilter();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.linearRampToValueAtTime(slideTo, t0 + dur);
  lp.type = "lowpass";
  lp.frequency.value = 1800;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.03, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(lp);
  lp.connect(g);
  g.connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

// Built-in fallbacks, used only when no file exists for an event.
const synth: Record<SoundName, () => void> = {
  step() { tone(520, 0, 0.07, "triangle", 0.14, 380); },
  roll() { // dice rattling on a table
    for (let k = 0; k < 9; k++) tone(300 + Math.random() * 500, k * 0.075, 0.035, "square", 0.07);
    tone(220, 0.72, 0.09, "triangle", 0.14);
  },
  capture() { // sad-trombone "wah wah wah waaah"
    ([[233, 0, 0.28], [220, 0.3, 0.28], [208, 0.6, 0.28]] as [number, number, number][])
      .forEach(([f, t, d]) => tone(f, t, d, "sawtooth", 0.28));
    tone(196, 0.9, 0.8, "sawtooth", 0.3, 170);
  },
  home() { // victory fanfare
    [523, 659, 784].forEach((f, i) => tone(f, i * 0.12, 0.14, "square", 0.18));
    tone(1047, 0.36, 0.6, "square", 0.2);
    tone(1319, 0.36, 0.6, "triangle", 0.15);
  },
};

// Look for each listed file once, keep the ones that really are audio.
const loaded: Partial<Record<SoundName, Promise<HTMLAudioElement[]>>> = {};
async function probe(file: string): Promise<HTMLAudioElement | null> {
  try {
    const r = await fetch(`/sounds/${file}`, { method: "HEAD" });
    if (!r.ok || !(r.headers.get("content-type") || "").startsWith("audio")) return null;
    const a = new Audio(`/sounds/${file}`);
    a.preload = "auto";
    return a;
  } catch {
    return null;
  }
}
const files = (n: SoundName) =>
  (loaded[n] ??= Promise.all(SOUND_FILES[n].map(probe)).then((l) => l.filter((a): a is HTMLAudioElement => !!a)));

/** Call once at start-up so the first sound isn't delayed by the file lookup. */
export function preloadSounds() {
  // Create the audio engine on the first touch so the very first sound has no start-up delay.
  window.addEventListener("pointerdown", () => ac(), { once: true });
  (Object.keys(SOUND_FILES) as SoundName[]).forEach((n) => void files(n));
}

export async function play(name: SoundName) {
  if (muted) return;
  const list = await files(name);
  if (list.length) {
    const a = list[Math.floor(Math.random() * list.length)].cloneNode(true) as HTMLAudioElement; // clone = can overlap
    a.volume = VOLUME[name];
    try { await a.play(); return; } catch { /* fall back to synth */ }
  }
  synth[name]();
}
