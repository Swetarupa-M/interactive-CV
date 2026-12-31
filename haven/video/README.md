# Haven explainer film

About 85 seconds, 1920×1080. The phone in the film shows the real app, recorded frame by frame.

1. Build and serve the app: `npm run build && npx vite preview --port 4173` in `haven/app`.
2. Record the app: `node capture.cjs http://localhost:4173/ clips`
3. Speak the script: `python narration.py kokoro.onnx voices.bin voice` (Kokoro, a free British voice; needs `kokoro-onnx` and `soundfile`)
4. Bundle the scenes: `../app/node_modules/.bin/esbuild film.ts --bundle --outfile=film.js --alias:react=../app/node_modules/react`
5. Draw the film: `node render.cjs clips voice/lines.json out`
6. Mix the sound: `python soundtrack.py out/info.json voice sound.wav`, then join the parts and the sound with ffmpeg.

`node` steps need Playwright. To change the words, edit `LINES` in `narration.py`; the captions follow by themselves.
