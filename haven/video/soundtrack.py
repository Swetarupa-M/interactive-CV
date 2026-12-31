# python soundtrack.py <info.json> <lines folder> <out.wav>   Voice, soft music and Haven's own sounds, mixed together.
import json, subprocess, sys
import numpy as np, soundfile as sf
info, lines, out = sys.argv[1:]
info = json.load(open(info)); SR = 48000
N = int(info["frames"] / 30 * SR); T = np.arange(N) / SR
rng = np.random.default_rng(4)
here = __file__.rsplit("/", 1)[0] if "/" in __file__ else "."
def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def ramp(n, a, b):
    e = np.ones(n); a, b = int(a * SR), int(b * SR)
    e[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2; e[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return e
def put(bed, sound, at, gain=1.0):
    i = int(at * SR); n = max(0, min(len(sound), N - i)); bed[i:i + n] += sound[:n] * gain

voice = np.zeros(N)
for i, start in enumerate(info["starts"]):
    a = load(f"{lines}/l{i}.wav"); put(voice, a, start + info["lead"])
voice *= 0.1 / np.sqrt(np.mean(voice[np.abs(voice) > 0.01] ** 2))

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
music = np.zeros((2, N))
chords = [[38, 57, 61, 64, 66], [35, 54, 57, 62, 66], [43, 55, 59, 62, 66], [40, 55, 59, 64, 67], [33, 52, 57, 61, 64]]
for k in range(int(N / SR / 7) + 1):
    n = int(10.5 * SR); t = np.arange(n) / SR; e = ramp(n, 3.4, 3.8)
    for j, m in enumerate(chords[k % 5]):
        for side in (0, 1):
            f = hz(m) * (1 + (side - 0.5) * 0.0022); ph = rng.uniform(0, 6.28)
            wave = np.sin(2 * np.pi * f * t + ph) + 0.28 * np.sin(4 * np.pi * f * t + ph) + 0.09 * np.sin(6 * np.pi * f * t)
            put(music[side], wave * e * (0.8 + 0.2 * np.sin(2 * np.pi * 0.13 * t + j)), k * 7, 0.03 if j else 0.045)
    for s in range(6):  # a few soft struck notes
        m = rng.choice(chords[k % 5][1:]) + 12; t = np.arange(int(3 * SR)) / SR
        note = (np.sin(2 * np.pi * hz(m) * t) + 0.25 * np.sin(2 * np.pi * hz(m) * 3.01 * t) * np.exp(-t * 7)) * np.exp(-t * 1.9) * np.minimum(1, t / 0.012)
        at, pan = k * 7 + 1 + s * 1.1 + rng.uniform(0, 0.35), rng.uniform(0.3, 0.7)
        for side, g in ((0, 1 - pan), (1, pan)):
            put(music[side], note, at, 0.05 * g); put(music[1 - side], note, at + 0.31, 0.018 * g)
at = info["starts"]
sounds = np.zeros(N)
def clip(name, start, secs, gain, skip=0):
    a = load(f"{here}/../app/public/sounds/{name}.mp3"); a = np.tile(a, 3)[int(skip * SR):int((skip + secs) * SR)]
    a = a / np.sqrt(np.mean(a ** 2)) * gain; put(sounds, a * ramp(len(a), 1, 1.4), start)
clip("purr", at[1] + 0.3, 5.6, 0.02)
clip("whales", at[7] + 1.9, 7.4, 0.036, 2)
n = int(4 * SR); t = np.arange(n) / SR; f = 73.4 + 18 * np.clip(t / 3, 0, 1) ** 1.5; ph = 2 * np.pi * np.cumsum(f) / SR
put(sounds, (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * ramp(n, 0.5, 1), at[6] + 4.1, 0.12)

win = int(0.25 * SR); loud = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, "same"))
duck = 1 - 0.5 * np.clip(loud / 0.04, 0, 1)
duck = np.convolve(np.pad(duck, win, mode="edge"), np.ones(win) / win, "same")[win:-win]
quiet = np.ones(N); a, b = int((at[7] + 1) * SR), int(at[8] * SR); quiet[a:b] = 0.4; w = SR
quiet = np.convolve(np.pad(quiet, w, mode="edge"), np.ones(w) / w, "same")[w:-w]
mix = np.stack([voice + (m * 0.62 * quiet + sounds) * duck for m in music]) * ramp(N, 0.4, 2)
mix = np.tanh(mix * 1.5) / 1.5
sf.write(out, mix.T, SR)
rms = lambda x: round(float(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)), 1)
print("peak", round(float(np.abs(mix).max()), 2), "voice", rms(voice[np.abs(voice) > 0.01]), "bed under voice", rms(((music[0] * 0.62 * quiet + sounds) * duck)[loud > 0.03]))
