# Open Session: how the real build could work

Wireframe branch only. Nothing here is live.

## The flow
1. **Seed:** each session has its own page. The seed plays in the browser and shows its details. "Download seed" gives the WAV plus a READ_ME.txt (tempo, key, feel, setup, sync-pop instructions).
2. **Add part:** a "+ Add part" button with a fixed list of instruments. The choice decides which row of the family tree it joins. Rows, nearest the seed first: Drums & percussion, Bass, Guitars, Keys, Lead vocals, Background vocals, Everything else. Several parts of the same kind sit side by side, left to right.
3. **Each part:** ▶ plays it alone; ☑ adds it to your package. Notes come only from the player who uploaded it (what they played, gear, tips for mixers). Nobody comments on other people's parts.
4. **Hear my package:** the seed plus every ticked part play together, in sync, with a small fader and mute for each.
5. **Download package:** one zip of the original WAVs, each starting at bar 1, plus a READ_ME listing who played what.

## Sync on the way in: the sync pop
- The seed starts with one short beep (1 kHz, a few milliseconds long), exactly 2 bars before bar 1.
- Members bounce their part with the pop track on, from the very start of the session.
- On upload, the server finds the pop (bandpass around 1 kHz, then find the first sharp onset), trims or pads so the pop sits at a fixed spot, then silences the pop. Every part ends up aligned to the sample.
- If no pop is found, the upload page says so right away, so the member can re-bounce.
- A fallback for files with no pop: cross-correlate against the seed (the BBC's open-source audio-offset-finder works this way). This only works when the part shares audio with the seed, so it can't be the main method.
- If everyone records at the seed's tempo, aligning the start is enough. The server also converts any 48 kHz file to 44.1 kHz so the lengths match.

## Playback in the browser (the hard part)
- Decode each part fully into memory with the Web Audio API and start every source on the same audio-clock time. That is what keeps them in sync. Separate audio players drift.
- Preview copies: use lossless or uncompressed files for previews, or trim the known encoder padding. MP3 and AAC add silence at the start (often 1,024 to 2,112 samples), which would knock compressed previews out of sync.
- Libraries worth trying: wavesurfer-multitrack (shared timeline, per-track volume) and waveform-playlist (an Audacity-style multitrack editor built on Tone.js and Web Audio).
- Levels: on upload, measure each part's loudness (ffmpeg loudnorm / EBU R128) and store a gain number. Previews start loudness-matched, and the faders adjust from there. The downloaded WAVs are never changed.

## Download package
- Build the zip in the browser with client-zip (small, streaming, no compression), fed by signed links to the original WAVs. No server zipping needed.

## Hosting
- Supabase Storage: the free plan caps each file at 50 MB (a 3:30 stereo 24-bit WAV is about 60 MB). The Pro plan ($25/month) raises the cap to 500 GB per file. Real use would need Pro, or file storage elsewhere such as Cloudflare R2.
- Upload checks (pop, sample rate, length, loudness) run in a small server job using ffmpeg.

## Data
See schema-proposal.sql (not applied).
