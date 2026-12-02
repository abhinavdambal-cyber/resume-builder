-- ResumeCraft single-table schema, constraints, trigger, grants, and RLS policies.
-- Apply with `supabase db push` after linking the intended project (never auto-apply without confirmation).

create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null default 'Untitled resume',
  template text not null default 'classic',
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint resumes_title_nonblank check (char_length(btrim(title)) > 0),
  constraint resumes_template_valid check (template in ('classic', 'modern')),
  constraint resumes_content_is_object check (jsonb_typeof(content) = 'object')
);

create index if not exists resumes_owner_updated_idx
  on public.resumes (owner_id, updated_at desc);

create or replace function public.set_resumes_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists resumes_set_updated_at on public.resumes;
create trigger resumes_set_updated_at
  before update on public.resumes
  for each row
  execute function public.set_resumes_updated_at();

alter table public.resumes enable row level security;

revoke all on table public.resumes from public, anon, authenticated;
grant select, delete on table public.resumes to authenticated;
grant insert (id, title, template, content) on table public.resumes to authenticated;
grant update (title, template, content) on table public.resumes to authenticated;

drop policy if exists "resumes_select_own" on public.resumes;
create policy "resumes_select_own"
  on public.resumes
  for select
  to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "resumes_insert_own" on public.resumes;
create policy "resumes_insert_own"
  on public.resumes
  for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

drop policy if exists "resumes_update_own" on public.resumes;
create policy "resumes_update_own"
  on public.resumes
  for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "resumes_delete_own" on public.resumes;
create policy "resumes_delete_own"
  on public.resumes
  for delete
  to authenticated
  using ((select auth.uid()) = owner_id);
