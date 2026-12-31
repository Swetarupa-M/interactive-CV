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
    """A running average, from running totals so long windows cost nothing extra."""
    w = max(1, int(secs * SR)); c = np.cumsum(np.concatenate([[0.0], np.pad(x, (w // 2, w - w // 2), mode="edge")]))
    return ((c[w:] - c[:-w]) / w)[:len(x)]
rms = lambda x: float(np.sqrt(np.mean(x ** 2)))
db = lambda x: round(20 * np.log10(x + 1e-9), 1)

src = load(voice_file)[0]; voice = np.zeros((2, N))
for start, line in zip(at, lines):
    cuts = [x["cut"] for x in line["sentences"]]
    level = rms(np.concatenate([src[int(a * SR):int(b * SR)] for a, b in cuts])); gain = 0.105 / level if level > 0.05 else 0.09 / level  # whispers stay a little softer
    for said in line["sentences"]:
        a, b = said["cut"]; seg = src[max(0, int((a - 0.1) * SR)):int((b + 0.14) * SR)] * gain
        put(voice, seg * ramp(len(seg), 0.03, 0.08), start + said["at"] - min(0.1, a))

def fit(m, length):
    """Lifts out, or plays again, a middle stretch where the two sides sound most alike, so the last chord still lands at the end."""
    hop = 2048; mono = m.mean(0); W = np.hanning(8192)
    S = np.array([np.abs(np.fft.rfft(mono[i:i + 8192] * W))[4:900] for i in range(0, len(mono) - 8192, hop)]) ** 0.4
    S /= np.linalg.norm(S, axis=1, keepdims=True) + 1e-9
    fps = SR / hop; span = int(2.5 * fps); best = (-1, 0, 0)
    spare = (m.shape[1] - length) / SR
    again = spare < 0; low, high = (-spare - 0.6, -spare + 1.2) if again else (spare - 1.2, spare + 0.6)
    for cut in range(max(1, int(low * fps)), int(high * fps)):
        like = (S[:len(S) - cut] * S[cut:]).sum(1); run = np.convolve(like, np.ones(span) / span, "valid")
        a, b = int(12 * fps), int(min(len(run), 55 * fps)); k = a + int(np.argmax(run[a:b]))
        best = max(best, (float(run[k]), k, cut))
    score, k, cut = best; x = int((k + span / 2) * hop); d = cut * hop; n = int(0.5 * SR); up = np.sin(np.linspace(0, np.pi / 2, n))
    print("music joined at", round(x / SR, 1), "likeness", round(score, 3))
    leave, land = (x + d, x) if again else (x, x + d)
    out = np.concatenate([m[:, :leave], m[:, leave:leave + n] * up[::-1] + m[:, land:land + n] * up, m[:, land + n:]], 1)[:, :length]
    return np.pad(out, ((0, 0), (0, length - out.shape[1])))
music = fit(load(music_file, 2), N)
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
says = [[x["at"] for x in l["sentences"]] for l in lines]
def tick(when, gain=0.03, pan=0.85): put(fx, tone(1900, 0.05, 110, 0.4) + 0.7 * tone(900, 0.05, 90), when, gain, pan)
def buzz(when):
    n = int(0.34 * SR); t = np.arange(n) / SR; put(fx, (np.sin(2 * np.pi * 155 * t) + 0.5 * np.sin(2 * np.pi * 310 * t)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 27 * t))) * ramp(n, 0.02, 0.05), when, 0.05, 0.85)
def rip(when, secs=0.5):
    n = int(secs * SR); x = rng.standard_normal(n); x -= smooth(x, 0.0008); x *= np.interp(np.arange(n), np.linspace(0, n, 40), rng.uniform(0.2, 1, 40)) * ramp(n, 0.08, 0.2); put(fx, x / np.abs(x).max(), when, 0.1, 0.6)
# 0: the day slips away. The clock ticks, then races.
t = 0.6
while t < 10.6: tick(at[0] + t); t += 0.75 if t < 4.4 else 0.4 if t < 7 else 0.2
pat(at[0] + 0.7, 0.13)
for w, f in ((4.75, 2100), (4.95, 2650)): put(fx, tone(f, 0.9, 7, 0.5), at[0] + w, 0.035, 0.65)                 # the cup
own("purr", at[0] + 4.6, 2.8, 0.022)
for w in (7.3, 7.75, 8.9): buzz(at[0] + w)
for k in range(6): put(fx, tone([880, 988, 784, 1175, 880, 1319][k], 0.35, 14, 0.3), at[0] + 7.6 + k * 0.32, 0.034, 0.6 + 0.06 * k)
own("night", at[0] + 8.9, 3.4, 0.03)
# 1: a mountain, the same thing over and over, a tangle
for k in range(15): pat(at[1] + 0.75 + k * 0.09, 0.05 + 0.004 * k, 0.2)
for k in range(5): put(fx, tone(196, 0.5, 9, 0.2), at[1] + 3.7 + k * 0.42, 0.06, 0.5)
for k in range(9): pluck(at[1] + 5.6 + k * 0.17, [147, 165, 175, 208, 147, 233, 196, 165, 139][k], 0.03, 0.8)
# 2: the page tears off
rip(at[2] + 1.7); put(fx, tone(98, 1.4, 3, 0.1) + 0.6 * tone(116.5, 1.4, 3.4), at[2] + 2.95, 0.13)
# 3: one cat after another
for k, w in enumerate((0.8, 4.5, 4.75, 5.0, 5.25)): put(fx, tone([294, 330, 392, 440, 587][k], 0.8, 6, 0.3), at[3] + w, 0.055, [0.5, 0.3, 0.6, 0.8, 0.15][k])
# 4: Haven, with a bird
own("purr", at[4] + 0.2, 6.6, 0.035); flutter(at[4] + 0.9, 2.0)
chirp(at[4] + 3.2, [(0, 2600, 3500, 0.11), (0.17, 2900, 3900, 0.13)]); chirp(at[4] + 6.7, [(0, 3100, 3700, 0.09), (0.13, 3100, 3800, 0.09), (0.26, 2700, 3300, 0.16)], 0.022)
# 5: starting
for i in range(17): put(fx, tone(1500 + rng.uniform(-250, 250), 0.05, 95, 0.5), at[5] + 2.0 + i * 0.06, 0.02, 0.7)
for t in (4.7, 6.3): tap(at[5] + t)
# 6: the vine, and up the drainpipe
for k in range(15): pluck(at[6] + 0.4 + k * 0.3, 261.6 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33][k] / 12), 0.03, 0.3 + k * 0.03)
for k in range(12): pat(at[6] + 0.5 + k * 0.27, 0.07 + 0.015 * (k % 2), 0.62)
pat(at[6] + 3.95, 0.14, 0.58)
# 7: working it out
for t, f in ((2.8, 220), (5.2, 277), (7.5, 330)): tap(at[7] + t); pluck(at[7] + t + 0.15, f, 0.05)
for k, f in enumerate((440, 554, 659)): pluck(at[7] + 7.8 + k * 0.13, f, 0.045, 0.4 + k * 0.1)
# 8: the cotton ball
for t in (1.2, 5.6):
    pat(at[8] + t, 0.16, 0.48)
    for b in range(1, 3): pat(at[8] + t + b * 0.49, 0.07 / b, 0.42)
tap(at[8] + 3.8); tap(at[8] + 5.1)
for k in range(5): pluck(at[8] + 5.4 + k * 0.17, 330 * 2 ** ([0, 4, 7, 9, 12][k] / 12), 0.034, 0.7)
# 9: rain that stops
shower = load(f"{here}/../app/public/sounds/pond.mp3")[0][int(SR):int(8.3 * SR)]
put(room, shower / rms(shower) * 0.07 * ramp(len(shower), 0.5, 2.6), at[9] - 0.1)
for t in (2.4, 3.9, 5.3): tap(at[9] + t)
for k in range(3): plip(at[9] + 5.2 + k * 0.5, k + 2, 0.13 - 0.02 * k, 0.3 + 0.2 * k)
# 10: the lake
own("stream", at[10], 8, 0.012)
for k in range(8):
    when, near = k * 1.05 + dice(k) * 0.4, dice(k + 50)
    if when < 8: plip(at[10] + when, k, 0.2 + 0.14 * near, 0.1 + 0.8 * ((dice(k + 9) + k * 0.41) % 1))
n = int(4.4 * SR); t = np.arange(n) / SR; f = 65.4 + 33 * np.clip(t / 3.2, 0, 1) ** 1.5; ph = 2 * np.pi * np.cumsum(f) / SR
put(room, (np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.18 * np.sin(3 * ph)) * ramp(n, 0.45, 1.3), at[10] + 4.2, 0.17)
# 11: night
own("night", at[11] + 0.2, 7.4, 0.022); own("whales", at[11] + 0.8, 4.6, 0.1, 2, 0.45); own("pond", at[11] + 4.3, 2.2, 0.04); own("purr", at[11] + 5.1, 3, 0.07, 0, 0.6)
for t in (3.2, 4.5, 5.5, 6.5): tap(at[11] + t, 0.3)
# 12: changing how it looks
for t in (2.7, 3.6, 5.2): tap(at[12] + t)

loud = np.sqrt(smooth(voice[0] ** 2, 0.2)); talk = smooth(np.clip(loud / 0.035, 0, 1), 0.35)
level = np.ones(N)
def turn(a, b, v): level[int(a * SR):int(b * SR)] = v
turn(0, at[4], 0.75); turn(at[9], at[10], 0.8); turn(at[10], at[10] + 3.9, 0.6); turn(at[10] + 3.9, at[11], 0.5); turn(at[11], at[12], 0.45)
level = smooth(level, 0.9)
# The music stops dead when movement is switched off, and picks up again for the ending.
stop = np.ones(N); stop[int((at[12] + 5.3) * SR):int((at[12] + 6.0) * SR)] = 0; level *= smooth(stop, 0.03)
# It sounds far away while things go wrong, and opens up when Haven arrives.
clear = np.zeros(N); clear[int(at[4] * SR):] = 1; clear = smooth(clear, 1.2)
music = np.stack([1.25 * smooth(m, 0.0007) * (1 - clear) + m * clear for m in music])
bed = music * level * (0.85 - 0.5 * talk)
rooms = room * (1 - 0.35 * talk)
mix = (voice + bed + rooms + fx) * ramp(N, 0.05, 1.6)
mix = np.tanh(mix * 1.25) / 1.25
sf.write(out, mix.T, SR)
on = loud > 0.03
ends = [a + l["sentences"][-1]["at"] + l["sentences"][-1]["cut"][1] - l["sentences"][-1]["cut"][0] for a, l in zip(at, lines)]
print("pause before each new scene's voice", [round(a + l["sentences"][0]["at"] - e, 2) for a, l, e in zip(at[1:], lines[1:], ends)])
print("voice", db(rms(voice[0][on])), "music under voice", db(rms(bed[0][on])), "music between", db(rms(bed[0][~on])), "whale scene", db(rms(rooms[0][int((at[11] + 2) * SR):int((at[11] + 7) * SR)])), "peak", round(float(np.abs(mix).max()), 2))
