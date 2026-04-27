-- Add is_default and sort_order to presets
alter table public.presets
  add column if not exists is_default  boolean not null default false,
  add column if not exists sort_order  integer not null default 0;

-- Index for efficient ordering
create index if not exists presets_user_order
  on public.presets (user_id, is_default desc, sort_order asc);
