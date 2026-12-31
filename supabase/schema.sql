-- MoraJaa (مُراجِع) — Supabase schema for single-use activation codes
-- Paste this into Supabase Dashboard -> SQL Editor -> Run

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
  created_at timestamptz not null default now(),
  used_at timestamptz,
  expires_at timestamptz
);

create index if not exists idx_activation_codes_status on public.activation_codes (status);
create index if not exists idx_activation_codes_device on public.activation_codes (device_id);
create index if not exists idx_activation_codes_created on public.activation_codes (created_at desc);

-- Security: enable Row Level Security with NO public policies.
-- Only your Render server using SUPABASE_SERVICE_ROLE_KEY can read or modify codes.
alter table public.activation_codes enable row level security;
