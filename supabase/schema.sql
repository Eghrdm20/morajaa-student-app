-- MoraJaa (مُراجِع) — Supabase schema for single-use activation codes & cloud student sync
-- Paste this into Supabase Dashboard -> SQL Editor -> Run (safe to re-run on existing projects)

create table if not exists public.activation_codes (
  code text primary key,
  plan text not null check (plan in ('monthly', 'exam_pack')),
  label_ar text not null,
  days integer not null check (days > 0),
  price_mad integer not null check (price_mad >= 0),
  status text not null default 'active' check (status in ('active', 'used', 'revoked')),
  student_name text,
  student_phone text,
  note text,
  device_id text,
  user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  used_at timestamptz,
  expires_at timestamptz
);

-- Safe upgrade if activation_codes table already existed without user_id
alter table public.activation_codes
  add column if not exists user_id uuid references auth.users (id) on delete set null;

create index if not exists idx_activation_codes_status on public.activation_codes (status);
create index if not exists idx_activation_codes_device on public.activation_codes (device_id);
create index if not exists idx_activation_codes_user on public.activation_codes (user_id);
create index if not exists idx_activation_codes_created on public.activation_codes (created_at desc);

-- Cloud-synced student workspace (lessons, flashcards mastery, revision tasks, Pomodoro & Pro link)
create table if not exists public.student_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  lessons jsonb not null default '[]'::jsonb,
  tasks jsonb not null default '[]'::jsonb,
  mastered_cards jsonb not null default '[]'::jsonb,
  pomodoros_today integer not null default 0,
  usage_date text,
  usage_count integer not null default 0,
  pro_code text,
  updated_at timestamptz not null default now()
);

-- Security: enable Row Level Security with NO public policies.
-- Only your Render server using SUPABASE_SERVICE_ROLE_KEY can read or modify these tables,
-- after verifying the student's real Supabase Auth token.
alter table public.activation_codes enable row level security;
alter table public.student_data enable row level security;
