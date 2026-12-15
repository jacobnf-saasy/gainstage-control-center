-- Open Session: proposed tables. NOT APPLIED to any database.
-- Wireframe branch only. Audio files would live in a Supabase Storage bucket
-- ("open-session"), with these tables holding the details about them.

create table os_sessions (
  id uuid primary key default gen_random_uuid(),
  number int unique not null,              -- Open Session No. 1, 2, ...
  title text not null,                     -- song title
  seed_by text not null,                   -- seed writer
  bpm numeric, song_key text, time_sig text,
  length_sec int, bars int,
  feel text, sounds_like text, seed_has text,
  instructions text,                       -- becomes the READ_ME.txt in the seed download
  seed_path text,                          -- storage path of the seed WAV
  seed_preview_path text,                  -- compressed copy for in-browser playback
  parts_due date, mixes_due date, reveal_on date,
  state text not null default 'draft'      -- draft | parts_open | mixing | revealed
);

create table os_lanes (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references os_sessions on delete cascade,
  name text not null,                      -- Drums, Bass, Keys, Guitars, Vocals, Other
  sort int not null default 0
);

create table os_takes (
  id uuid primary key default gen_random_uuid(),
  lane_id uuid references os_lanes on delete cascade,
  member_id bigint not null,               -- Kajabi member id
  member_name text not null,
  label text,                              -- "Take 1 · brushes"
  file_path text not null, preview_path text,
  sample_rate int, bit_depth int, length_sec numeric, starts_at_zero boolean,
  status text not null default 'pending',  -- pending | approved | sent_back
  sent_back_reason text,
  created_at timestamptz not null default now()
);

create table os_notes (
  id uuid primary key default gen_random_uuid(),
  take_id uuid references os_takes on delete cascade,
  author_name text not null, body text not null,
  created_at timestamptz not null default now()
);

create table os_mixes (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references os_sessions on delete cascade,
  mixer_name text not null, title text, note text,
  file_path text, created_at timestamptz not null default now()
);

create table os_mix_takes (                -- which takes each mix used (for credits)
  mix_id uuid references os_mixes on delete cascade,
  take_id uuid references os_takes on delete cascade,
  primary key (mix_id, take_id)
);
