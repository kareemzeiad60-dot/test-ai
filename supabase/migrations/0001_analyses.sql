-- Cattle AI: analyses table, owned per user via Supabase Auth.
create table if not exists public.analyses (
  id             bigint generated always as identity primary key,
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  image_data     text,
  image_name     text,
  top_breed      text not null,
  top_confidence real not null,
  predictions    jsonb not null,
  notes          text,
  created_at     timestamptz not null default now()
);

create index if not exists analyses_user_created_idx on public.analyses (user_id, created_at desc);

alter table public.analyses enable row level security;

create policy "own rows: select" on public.analyses for select to authenticated using (user_id = auth.uid());
create policy "own rows: insert" on public.analyses for insert to authenticated with check (user_id = auth.uid());
create policy "own rows: update" on public.analyses for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rows: delete" on public.analyses for delete to authenticated using (user_id = auth.uid());
