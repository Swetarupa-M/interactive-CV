# Speaks the narration with a British woman's voice (Kokoro "bf_emma", Apache 2.0).
# python narration.py <kokoro.onnx> <voices.bin> <out folder>
import json, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

LINES = [
 "Some days, starting is the hardest part. You know what to do. You even want to do it. And still, nothing moves.",
 "This is Haven. It helps you start, and it's kind when you can't.",
 "Type one thing you want to do. Choose how long. Then press start.",
 "While you work, a vine grows, to show how far you've come.",
 "Can't get started? Tell Haven why. It gives you one small step to try, and words from writers, filmmakers and cricketers.",
 "If you miss a plan, nobody tells you off. Haven asks what happened, and helps you make the next one smaller.",
 "Need a break? Breathe with the circle. Press and hold it, to hear a deep, soft note.",
 "At night, choose whale song, or a purring cat. The screen goes dark, and the sound slowly fades out.",
 "So, how would it look if it was your app? Choose plain words. Turn off the movement. Turn off the sound. Change the colours.",
 "Haven. Start with one small thing. Or take a rest. Both count.",
]
model, voices, out = sys.argv[1:]
k = Kokoro(model, voices)
info = []
for i, line in enumerate(LINES):
    parts, at, sentences = [], 0.0, []
    for s in re.findall(r"[^.?]+[.?]", line):
        s = s.strip()
        a, sr = k.create(s, voice="bf_emma", speed=0.9, lang="en-gb")
        a = np.asarray(a, dtype=np.float32)
        loud = np.where(np.abs(a) > 0.01)[0]
        a = a[max(0, loud[0] - 480): loud[-1] + 1800]
        gap = np.zeros(int(sr * 0.36), np.float32)
        sentences.append(dict(text=s, at=round(at, 3), dur=round(len(a) / sr, 3)))
        parts += [a, gap]
        at += (len(a) + len(gap)) / sr
    audio = np.concatenate(parts[:-1])
    sf.write(f"{out}/l{i}.wav", audio, sr)
    info.append(dict(dur=round(len(audio) / sr, 3), sentences=sentences))
json.dump(info, open(f"{out}/lines.json", "w"), indent=1)
print([x["dur"] for x in info])
