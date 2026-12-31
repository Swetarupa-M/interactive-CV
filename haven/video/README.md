# Haven explainer film

About 1 minute 50 seconds, 1920×1080. The phone in the film shows the real app, recorded frame by frame.

The script and its timing are in `script.py`; running it writes `lines.json`.

`script.py` uses three voice recordings: take 0 (the earlier film), take 1 (new lines) and take 2 (how Haven came about). A line whose `from` is `None` is not recorded yet, and its length is a guess.

1. Build and serve the app: `npm run build && npx vite preview --port 4173` in `haven/app`.
2. Record the app: `node capture.cjs http://localhost:4173/ clips`
3. Bundle the scenes: `../app/node_modules/.bin/esbuild film.ts --bundle --outfile=film.js --alias:react=../app/node_modules/react`
4. Draw the film: `node render.cjs clips lines.json out`
5. Mix the sound: `python soundtrack.py out/info.json voice.mp3 voice-2.mp3 voice-3.mp3 music.mp3 sound.wav`, then join the parts and the sound with ffmpeg.

`node` steps need Playwright. The voice (Imogen, `eleven_v4`) and score (`eleven_music_v2_5`) were made with ElevenLabs. `lines.json` holds where each sentence sits in the voice recording and when it is spoken. The rain and water drops are ElevenLabs sound effects; the bird, paws and chimes are made in `soundtrack.py`.
