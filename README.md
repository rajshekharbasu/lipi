# Lipi

A phone-sized composer for Hindi written in Roman letters and mixed with English. Each word shows how it was read, and a tap changes that reading. Nothing here calls a model. The lexicon and the example sentences are local.

Designed for Sarvam AI's Transliteration API. Scripted responses, no live model calls. A prototype by [Your Name]. Not affiliated with or endorsed by Sarvam AI.

## Run

```bash
npm install
npm test
npm run dev
```

`npm run build` writes a static export to `out/`.

Optional audio clips go in `public/audio` and only play when the app is built with `NEXT_PUBLIC_AUDIO=1`. There are no clips in this repo yet.

## URL flags

`?v=a` (default), `?v=b`, `?v=c` choose when ambiguity is raised. `?research=1` shows the switch. `?intro=0` skips the opening. `?latency=0` or `?latency=slow` changes the fake delay. `?fail=1` fails every 4th conversion. `?reset=1` clears memory and the intro flag.
