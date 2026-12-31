# Helpline numbers: paused, not finished

Don't release the app with this list yet.

`helplines.json` has 246 countries: 129 with a crisis line that two or more sources give, 71 with one source, 46 with none.

## Still to do
1. These listed lines don't say they cover suicide. Replace, relabel or remove each one:
   AG, BS, BJ, CU, DM, IR (addiction), IM (HIV charity), KI, KW (children), LA (women), MC (violence), NR (child protection), OM (family), PG, QA, TZ.
   QA, TZ and PG are general mental health lines and may be fine to keep.
2. UK: Wikipedia now shows 0800 58 58 58 first. Samaritans 116 123 is confirmed by two other sources, so keep it.
3. Tidy long line names, and give names in local scripts an English version.
4. Use each country's `more` link on the help screen in place of the general findahelpline.com link.
5. Credit Wikipedia (CC BY-SA 4.0) and the MIT-licensed lists in the app.
6. Run the tests in `tools/` again (`words.ts`, `crisis.cjs`).

## Sources
Wikipedia, Find A Helpline (used to check numbers), the emergency-and-helplines package, Hotline Helper, Open Helplines, and official pages named in each entry.
OpenCounseling and Befrienders don't want automated readers, so leave them out.
The scripts in `tools/` have temporary paths from the session they were written in.

## Also waiting
- Film: record the three touch lines below (ElevenLabs was busy), take out the "gallery" and "founder" scenes, and make the film again.
  - When you press and hold the picture, Haven hums softly, to help you feel calm.
  - When you slide your finger, the note moves with you, to help you feel settled.
  - And when you tap the water, it ripples, to help you slow down.
- "Why Haven exists" page: read swetarupa.com (needs network permission) and update it.
- Put the new version of the app online.
