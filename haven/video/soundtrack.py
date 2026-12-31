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

def shorten(m, length):
    """Lifts out a middle stretch where the two sides sound most alike, so the last chord still lands at the end."""
    hop = 2048; mono = m.mean(0); W = np.hanning(8192)
    S = np.array([np.abs(np.fft.rfft(mono[i:i + 8192] * W))[4:900] for i in range(0, len(mono) - 8192, hop)]) ** 0.4
    S /= np.linalg.norm(S, axis=1, keepdims=True) + 1e-9
    fps = SR / hop; span = int(2.5 * fps); best = (-1, 0, 0)
    spare = (m.shape[1] - length) / SR
    for cut in range(int((spare - 1.2) * fps), int((spare + 0.6) * fps)):
        like = (S[:len(S) - cut] * S[cut:]).sum(1); run = np.convolve(like, np.ones(span) / span, "valid")
        a, b = int(12 * fps), int(min(len(run), 55 * fps)); k = a + int(np.argmax(run[a:b]))
        best = max(best, (float(run[k]), k, cut))
    score, k, cut = best; x = int((k + span / 2) * hop); d = cut * hop; n = int(0.5 * SR); up = np.sin(np.linspace(0, np.pi / 2, n))
    print("music joined at", round(x / SR, 1), "likeness", round(score, 3))
    out = np.concatenate([m[:, :x], m[:, x:x + n] * up[::-1] + m[:, x + d:x + d + n] * up, m[:, x + d + n:]], 1)[:, :length]
    return np.pad(out, ((0, 0), (0, length - out.shape[1])))
music = shorten(load(music_file, 2), N)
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

def pat(when, gain=0.09, pan=0.6):  # a soft paw
    n = int(0.12 * SR); t = np.arange(n) / SR
    put(fx, (np.sin(2 * np.pi * (150 - 500 * t) * t) + 0.35 * smooth(rng.standard_normal(n), 0.0006)) * np.exp(-t * 48), when, gain, pan)
def chirp(when, notes, gain=0.03, pan=0.72):
    for wait, a, b, secs in notes:
        n = int(secs * SR); u = np.linspace(0, 1, n); f = a + (b - a) * np.sin(u * np.pi * 0.75) + 90 * np.sin(u * secs * 2 * np.pi * 34)
        note = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u) ** 1.3
        for echo, g in ((0, 1), (0.11, 0.22), (0.23, 0.1)): put(fx, note, when + wait + echo, gain * g, pan if echo == 0 else 1 - pan)
def flutter(start, secs, gain=0.05):
    n = int(secs * SR); t = np.arange(n) / SR; x = smooth(rng.standard_normal(n), 0.0009); x -= smooth(x, 0.006)
    beat = np.clip(np.sin(2 * np.pi * 25 / 2 / np.pi * 2 * t), 0, 1) ** 2; x = x * beat * np.linspace(0.25, 1, n) * ramp(n, 0.3, 0.12)
    m = np.stack([x * np.linspace(0.2, 0.7, n), x * np.linspace(1, 0.7, n)]); put(fx, m / np.abs(m).max(), start, gain)
take = load(f"{here}/sounds/drops-take.mp3")[0]
plips = [p / np.abs(p).max() for p in (take[int((x - 0.03) * SR):int((x + 1.5) * SR)] * np.minimum(1, np.linspace(5, 0, int((x + 1.5) * SR) - int((x - 0.03) * SR))) for x in (0.86, 2.72, 9.37, 11.48))]
def plip(when, k, gain, pan):
    p = plips[k % 4]; r = (0.92, 1.12, 1.0, 1.2, 0.86)[k % 5]; put(fx, np.interp(np.arange(0, len(p) - 1, r), np.arange(len(p)), p), when - 0.03 / r, gain, pan)
def dice(n): v = np.sin(n * 127.1 + 11.7) * 43758.5453; return v - np.floor(v)  # the same dice as moments.ts, so every drop is heard as it lands

for s in at[1:]: sweep(s - 0.05, 0.035)
for k in range(9): pluck(at[0] + 0.3 + k * 0.24, [147, 165, 175, 208, 147, 233, 196, 165, 139][k], 0.022, 0.75)   # the knot winding up
put(fx, tone(98, 0.9, 5, 0.1) + 0.6 * tone(196, 0.9, 9), at[0] + 3.0, 0.16)                                      # the cat's look
own("purr", at[1] + 0.2, 5, 0.035)
flutter(at[1] + 0.7, 2.0)
chirp(at[1] + 3.0, [(0, 2600, 3500, 0.11), (0.17, 2900, 3900, 0.13)]); chirp(at[1] + 4.9, [(0, 3100, 3700, 0.09), (0.13, 3100, 3800, 0.09), (0.26, 2700, 3300, 0.16)], 0.022)
for i in range(27): put(fx, tone(1500 + rng.uniform(-250, 250), 0.05, 95, 0.5), at[2] + 0.45 + i * 0.045, 0.02, 0.7)  # typing
for t in (2.0, 3.2): tap(at[2] + t)
for k in range(15): pluck(at[3] + 0.4 + k * 0.27, 261.6 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33][k] / 12), 0.03, 0.3 + k * 0.03)  # leaves opening
for k in range(11): pat(at[3] + 0.5 + k * 0.27, 0.07 + 0.015 * (k % 2), 0.62)                                      # up the drainpipe
pat(at[3] + 3.65, 0.14, 0.58)
for t, f in ((2.4, 220), (4.5, 277), (7.7, 330)): tap(at[4] + t); pluck(at[4] + t + 0.15, f, 0.05)
for k, f in enumerate((440, 554, 659)): pluck(at[4] + 7.95 + k * 0.13, f, 0.045, 0.4 + k * 0.1)                     # there it is
for t in (1.2, 5.6):                                                                                              # the cotton ball
    pat(at[5] + t, 0.16, 0.48)
    for b in range(1, 3): pat(at[5] + t + b * 0.49, 0.07 / b, 0.42)
tap(at[5] + 3.5); tap(at[5] + 5.5)
for k in range(5): pluck(at[5] + 6.0 + k * 0.17, 330 * 2 ** ([0, 4, 7, 9, 12][k] / 12), 0.034, 0.7)
shower = np.tile(load(f"{here}/../app/public/sounds/pond.mp3")[0], 1)[int(SR):int(6.9 * SR)]
put(room, shower / rms(shower) * 0.075 * ramp(len(shower), 0.5, 2.2), at[6] - 0.1)
for t in (1.7, 3.1, 4.5): tap(at[6] + t)
own("stream", at[7], 7.6, 0.012)
for k in range(8):
    when, near = k * 1.05 + dice(k) * 0.4, dice(k + 50)
    if when < 7.5: plip(at[7] + when, k, 0.2 + 0.14 * near, 0.1 + 0.8 * ((dice(k + 9) + k * 0.41) % 1))
for k in range(3): plip(at[6] + 3.9 + k * 0.45, k + 2, 0.13 - 0.02 * k, 0.3 + 0.2 * k)                              # last drops as the rain stops
n = int(3.7 * SR); t = np.arange(n) / SR; f = 65.4 + 33 * np.clip(t / 2.6, 0, 1) ** 1.5; ph = 2 * np.pi * np.cumsum(f) / SR
put(room, (np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.18 * np.sin(3 * ph)) * ramp(n, 0.45, 1.3), at[7] + 4.7, 0.17)
own("night", at[8] + 0.2, 6.6, 0.022); own("whales", at[8] + 0.5, 5.6, 0.1, 2, 0.45); own("purr", at[8] + 3, 4, 0.065, 0, 0.6)
for t in (2.2, 3.8, 5.3): tap(at[8] + t, 0.3)
for t in (1.9, 3.9, 6.1): tap(at[9] + t)

loud = np.sqrt(smooth(voice[0] ** 2, 0.2)); talk = smooth(np.clip(loud / 0.035, 0, 1), 0.35)
level = np.ones(N)
def turn(a, b, v): level[int(a * SR):int(b * SR)] = v
turn(at[6], at[7], 0.8); turn(at[7], at[7] + 4.4, 0.6); turn(at[7] + 4.4, at[8], 0.5); turn(at[8], at[9], 0.45)
level = smooth(level, 0.9)
# The music stops dead on "Off." and picks up again on "It's your app."
stop = np.ones(N); stop[int((at[9] + 6.1) * SR):int((at[9] + 7) * SR)] = 0; level *= smooth(stop, 0.03)
bed = music * level * (0.85 - 0.5 * talk)
rooms = room * (1 - 0.35 * talk)
mix = (voice + bed + rooms + fx) * ramp(N, 0.05, 1.6)
mix = np.tanh(mix * 1.25) / 1.25
sf.write(out, mix.T, SR)
on = loud > 0.03
quiet = [round((b + lead + 0.12) - (a + lead + (l["cut"][1] - l["cut"][0]) - 0.22), 2) for a, b, l in zip(at, at[1:], lines)]
print("pause before each new line", quiet)
print("voice", db(rms(voice[0][on])), "music under voice", db(rms(bed[0][on])), "music between", db(rms(bed[0][~on])), "whale scene", db(rms(rooms[0][int((at[8] + 2) * SR):int((at[8] + 7) * SR)])), "peak", round(float(np.abs(mix).max()), 2))
