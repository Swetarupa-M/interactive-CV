# python soundtrack.py <info.json> <voice.mp3> <music.mp3> <out.wav>   Voice, score, Haven's own sounds and small effects.
import json, os, subprocess, sys
import numpy as np, soundfile as sf
info, voice_file, music_file, out = sys.argv[1:]
here = os.path.dirname(os.path.abspath(__file__))
info = json.load(open(info)); lines = json.load(open(f"{here}/lines.json")); SR = 48000
N = int(info["frames"] / 30 * SR); rng = np.random.default_rng(4); at, lead = info["starts"], info["lead"]
def load(path, ch=1):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", str(ch), "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float).reshape(-1, ch).T
def ramp(n, a, b):
    e = np.ones(n); a, b = max(1, int(a * SR)), max(1, int(b * SR))
    e[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2; e[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return e
def put(bed, sound, when, gain=1.0, pan=0.5):
    i = int(when * SR); n = max(0, min(sound.shape[-1], N - i))
    for side, g in ((0, 1 - pan), (1, pan)):
        bed[side, i:i + n] += (sound[:n] if sound.ndim == 1 else sound[side, :n]) * gain * g * 2
def smooth(x, secs):
    w = int(secs * SR); return np.convolve(np.pad(x, w, mode="edge"), np.ones(w) / w, "same")[w:-w]
rms = lambda x: float(np.sqrt(np.mean(x ** 2)))
db = lambda x: round(20 * np.log10(x + 1e-9), 1)

src = load(voice_file)[0]; voice = np.zeros((2, N))
for start, line in zip(at, lines):
    a, b = [int(x * SR) for x in line["cut"]]; seg = src[max(0, a):b].copy()
    level = rms(seg[np.abs(seg) > 0.01]); seg *= 0.105 / level if level > 0.05 else 0.085 / level  # keep whispers a little softer
    put(voice, seg * ramp(len(seg), 0.02, 0.08), start + lead)

music = load(music_file, 2)[:, :N]; music = np.pad(music, ((0, 0), (0, N - music.shape[1])))
music *= 0.1 / rms(music)

fx = np.zeros((2, N)); room = np.zeros((2, N))
def own(name, start, secs, level, skip=0, pan=0.5):
    a = np.tile(load(f"{here}/../app/public/sounds/{name}.mp3")[0], 3)[int(skip * SR):int((skip + secs) * SR)]
    put(room, a / rms(a) * level * ramp(len(a), 0.9, 1.3), start, 1, pan)
def tone(f, secs, fall, bright=0.25):
    t = np.arange(int(secs * SR)) / SR
    return (np.sin(2 * np.pi * f * t) + bright * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 14)) * np.exp(-t * fall) * np.minimum(1, t / 0.003)
def tap(when, pan=0.68): put(fx, tone(620, 0.16, 38, 0.6) + 0.5 * tone(210, 0.16, 30), when, 0.075, pan)
def pluck(when, f, gain=0.05, pan=0.5): put(fx, tone(f, 1.6, 3.6, 0.35), when, gain, pan); put(fx, tone(f, 1.2, 4), when + 0.19, gain * 0.3, 1 - pan)
def sweep(when, gain=0.05):
    n = int(1.25 * SR); x = rng.standard_normal(n); f = np.fft.rfft(x); hz = np.fft.rfftfreq(n, 1 / SR)
    lo, hi = [np.fft.irfft(f * np.exp(-((np.log2(hz + 1) - np.log2(c)) ** 2) / 0.9), n) for c in (420, 1500)]
    p = np.linspace(0, 1, n); w = (lo * (1 - p) + hi * p * 0.7) * np.sin(np.pi * p ** 0.7) ** 2
    w /= np.abs(w).max(); m = np.stack([w * (1 - p * 0.6), w * (0.4 + p * 0.6)]); put(fx, m, when, gain)

for s in at[1:]: sweep(s - 0.05)
for k in range(9): pluck(at[0] + 0.3 + k * 0.24, [147, 165, 175, 208, 147, 233, 196, 165, 139][k], 0.022, 0.75)   # the knot winding up
put(fx, tone(98, 0.9, 5, 0.1) + 0.6 * tone(196, 0.9, 9), at[0] + 3.15, 0.16)                                     # the cat's look
own("purr", at[1] + 0.2, 6.6, 0.05)
for i in range(27): put(fx, tone(1500 + rng.uniform(-250, 250), 0.05, 95, 0.5), at[2] + 0.45 + i * 0.045, 0.02, 0.7)  # typing
for t in (2.0, 3.2): tap(at[2] + t)
for k in range(15): pluck(at[3] + 0.45 + k * 0.3, 261.6 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33][k] / 12), 0.032, 0.2 + k * 0.045)  # leaves opening
for t, f in ((2.4, 220), (4.5, 277), (7.7, 330)): tap(at[4] + t); pluck(at[4] + t + 0.15, f, 0.05)
for k, f in enumerate((440, 554, 659)): pluck(at[4] + 8.0 + k * 0.13, f, 0.045, 0.4 + k * 0.1)                      # there it is
tap(at[5] + 4.5); tap(at[5] + 6.5)
for k in range(5): pluck(at[5] + 7.0 + k * 0.17, 330 * 2 ** ([0, 4, 7, 9, 12][k] / 12), 0.034, 0.7)
for t in (2.5, 4.4, 6.3): tap(at[6] + t)
n = int(4.6 * SR); t = np.arange(n) / SR; f = 65.4 + 33 * np.clip(t / 3.4, 0, 1) ** 1.5; ph = 2 * np.pi * np.cumsum(f) / SR
put(room, (np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.18 * np.sin(3 * ph)) * ramp(n, 0.5, 1), at[7] + 4.7, 0.17)
own("night", at[8] + 0.2, 8.6, 0.022); own("whales", at[8] + 1.3, 6.4, 0.1, 2, 0.45); own("purr", at[8] + 3.8, 5, 0.065, 0, 0.6)
for t in (2.2, 3.8, 5.3): tap(at[8] + t, 0.3)
for t in (1.9, 3.9, 6.1): tap(at[9] + t)

loud = np.sqrt(smooth(voice[0] ** 2, 0.2)); talk = smooth(np.clip(loud / 0.035, 0, 1), 0.35)
level = np.ones(N)
def turn(a, b, v): level[int(a * SR):int(b * SR)] = v
turn(at[7] + 0.5, at[7] + 4.4, 0.75); turn(at[7] + 4.4, at[8], 0.5); turn(at[8], at[9], 0.45)
level = smooth(level, 0.9)
# The music stops dead on "Off." and picks up again on "It's your app."
stop = np.ones(N); stop[int((at[9] + 6.1) * SR):int((at[9] + 7) * SR)] = 0; level *= smooth(stop, 0.03)
bed = music * level * (0.85 - 0.5 * talk)
rooms = room * (1 - 0.35 * talk)
mix = (voice + bed + rooms + fx) * ramp(N, 0.05, 1.6)
mix = np.tanh(mix * 1.25) / 1.25
sf.write(out, mix.T, SR)
on = loud > 0.03
print("voice", db(rms(voice[0][on])), "music under voice", db(rms(bed[0][on])), "music between", db(rms(bed[0][~on])), "whale scene", db(rms(rooms[0][int((at[8] + 2) * SR):int((at[8] + 7) * SR)])), "peak", round(float(np.abs(mix).max()), 2))
