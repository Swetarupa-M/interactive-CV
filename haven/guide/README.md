# Haven guide

`index.html` is the guide for people using Haven. It opens on its own, with no build step.

- New screens: serve the app (`npm run build && npx vite preview --port 4173` in `haven/app`), run `node shots.cjs`, then turn the PNGs in `screens/` into WebP.
- The kitty at the top: `../app/node_modules/.bin/esbuild kitty.ts --bundle --outfile=kitty.js`

- The PDF: `node pdf.cjs` makes `how-to-use-haven.pdf`.
- The guide inside the app is `../app/src/Guide.tsx`. Keep the steps the same in both.

Button names in the guide match the app word for word. If one changes in the app, change it here too.
