# Open Session: how the real build could work

Wireframe branch only. Nothing here is live.

## The flow
1. **Seed:** each session has its own page. The seed plays in the browser and shows its details. "Download seed" gives the seed WAV, a pop track and a READ_ME.txt (tempo, key, feel, setup, pop instructions).
2. **Add part:** a "+ Add part" button with a fixed list of instruments. The choice decides which row of the family tree it joins. Rows, nearest the seed first: Drums & percussion, Bass, Guitars, Keys, Lead vocals, Background vocals, Everything else. Several parts of the same kind sit side by side, left to right.
3. **Each part:** ▶ plays it alone; ☑ adds it to your package. Notes come only from the player who uploaded it (what they played, gear, tips for mixers). Nobody comments on other people's parts.
4. **Hear my package:** the seed plus every ticked part play together, in sync, with a small fader and mute for each.
5. **Download package:** one zip of the full-quality aligned WAVs (pops removed), each starting at bar 1, plus a READ_ME listing who played what.

## Sync on the way in: head and tail pops
- **The seed writer owns the pops.** The seed has a short beep (1 kHz, a few ms) on bar 1 and a second one 2 bars after the last bar. The music starts on bar 3.
- **Seed upload:** the site finds both pops and records their exact sample positions. Those two positions are the sync reference for the whole session. No pops, no publish.
- **Member download:** seed WAV + POP_TRACK.wav (the two pops alone, cut from the seed automatically) + READ_ME. Members mute the seed, keep the pop track on, and bounce from bar 1 through the tail pop.
- **Part upload:** the worker finds both pops (matched filter against the seed's own pop), shifts the part so its head pop lands on the seed's head pop to the sample, then silences both pops.
- **Drift check:** the distance between head and tail pop must match the seed's (within a few samples). A mismatch means a wrong sample rate or tempo-stretching on bounce, and the member is asked to re-bounce.
- **That's all it checks:** alignment and file integrity (format, clipping, true peak). There is never a grid or timing check. Parts that push, lay back or breathe stay exactly as played.
- Any 48 kHz file is converted to 44.1 kHz (soxr, high quality) before the pop check.

## Playback in the browser (the hard part)
- Decode each part fully into memory with the Web Audio API and start every source on the same audio-clock time. That is what keeps them in sync. Separate audio players drift.
- Preview copies: compressed (about a fifth the size) and cut into short chunks so phones can stack many parts. Encoders add silence at the start (often 1,024 to 2,112 samples), so the worker trims it and compares each preview against the full-quality file before publishing. Off by a sample, it doesn't go live.
- Libraries worth trying: wavesurfer-multitrack (shared timeline, per-track volume) and waveform-playlist (an Audacity-style multitrack editor built on Tone.js and Web Audio).
- Levels: on upload, measure each part's loudness (ffmpeg loudnorm / EBU R128) and store a gain number. Previews start loudness-matched, and the faders adjust from there. The downloaded WAVs are never changed.

## Download package
- Build the zip in the browser with client-zip (small, streaming, no compression), fed by signed links to the original WAVs. No server zipping needed.

## Hosting
- Supabase Storage: the free plan caps each file at 50 MB (a 3:30 stereo 24-bit WAV is about 60 MB). The Pro plan ($25/month) raises the cap to 500 GB per file. Real use would need Pro, or file storage elsewhere such as Cloudflare R2.
- Upload checks (pop, sample rate, length, loudness) run in a small server job using ffmpeg.

## Data
See schema-proposal.sql (not applied).
