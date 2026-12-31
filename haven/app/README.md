# Haven, the app

A standalone app for phones and computers. It is separate from the Teams version in `../bot`, `../tab` and `../manifest`.

- `npm install`, then `npm run dev` to work on it, or `npm run build` to create `dist/`.
- `dist/` can go on any static web host with HTTPS. People can then install it from their browser and use it offline.
- Everything a person enters stays on their device.
- `drape` and `sit` in `public/cats`, and the recordings in `public/sounds`, were made with ElevenLabs. The other cats are drawn by `art/draw-cats.cjs`. The remaining sounds are generated in the app.
- `src/reasons.ts` holds what Haven asks, guesses and suggests, and how it learns. It uses simple counts kept on the device, not an online AI service. People can see and remove everything it has learned.
- `src/moments.ts` draws the pictures where something happens (lake, house, cotton ball, bird, rain). The film uses the same code. A touch on water falls like a drop.
