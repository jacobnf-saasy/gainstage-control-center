# Open Session sync test: what to bounce

About 45 minutes in your DAW. Nothing has to sound good. We're testing the pops, not the music.

## 1. Make a tiny seed (10 min)
- New session: **92 BPM, 4/4, 44.1 kHz, 24-bit.**
- Make two tracks:
  - **SEED:** any 8–16 bars of music (a guitar loop is fine), starting on **bar 3**.
  - **POPS:** drop `pop.wav` on the downbeat of **bar 1**, and again **2 bars after the last bar of music**. No plugins on this track.
- Bounce **SEED + POPS together** from bar 1 to one bar past the tail pop. Name it `seed.wav`.

## 2. Bounce six "member parts" (30 min)
For each one: add a new track, play something on it (sloppy and off the grid is good, that's part of the test), **mute SEED, leave POPS on**, then bounce your new track + POPS.

| File name | How to bounce it | What should happen |
|---|---|---|
| `1_normal.wav` | Bar 1 through past the tail pop. Play loose. | Pass, lined up to the sample, playing untouched |
| `2_early.wav` | Start the bounce a bar or two before bar 1 (or a few seconds early) | Pass, the extra front gets trimmed |
| `3_48k.wav` | Same as 1, but export at 48 kHz | Pass, converted to 44.1 |
| `4_no_pop.wav` | POPS track muted | Sent back: no head pop |
| `5_short.wav` | Stop the bounce before the tail pop | Sent back: no tail pop |
| `6_fx_pop.wav` | Put a reverb or EQ on POPS, then bounce | Pass with a warning to bounce the pops dry |

Optional, if your DAW makes it easy: `7_stretch.wav`. Change the session tempo to 93 with the regions following tempo (Flex/Elastic on), and bounce. It should be sent back with "tempo stretching" as the likely cause.

## 3. Send them
Attach the files in the chat, or put them in one Dropbox folder and tell me its name. Also tell me which DAW and version you used, since that's the main thing these files test beyond my synthetic ones.

## What I already tested
Synthetic files with known right answers (`torture_test.py`): 3 seed checks and 10 member bounces, including off-grid playing, a pickup in bar 2, a note ringing over the tail pop, 48 kHz, the wrong session rate, tempo stretching, a flipped and quieter pop, and effects on the pop. All came out as expected. Clean bounces line up to the exact sample, with the pop removed to below −85 dB and the playing under it untouched.
