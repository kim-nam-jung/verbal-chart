-- presets
create table if not exists public.presets (
  id                uuid        default gen_random_uuid() primary key,
  user_id           uuid        references auth.users(id) on delete cascade not null,
  name              text        not null default '새 프리셋',
  template_text     text        not null default '',
  use_abbreviations boolean     not null default true,
  created_at        timestamptz default now() not null,
  updated_at        timestamptz default now() not null
);

alter table public.presets enable row level security;

create policy "Users manage own presets"
  on public.presets for all
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- abbreviations
create table if not exists public.abbreviations (
  id           uuid        default gen_random_uuid() primary key,
  user_id      uuid        references auth.users(id) on delete cascade not null,
  abbreviation text        not null,
  expansion    text        not null,
  created_at   timestamptz default now() not null
);

alter table public.abbreviations enable row level security;

create policy "Users manage own abbreviations"
  on public.abbreviations for all
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- global abbreviation apply setting in profiles
alter table public.profiles
  add column if not exists abbreviations_global_apply boolean not null default true;
