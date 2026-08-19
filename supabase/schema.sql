-- Novella cloud schema. Run this once in your Supabase project's SQL editor
-- (Dashboard → SQL Editor → New query). Safe to re-run (uses IF NOT EXISTS).

-- ─── profiles ────────────────────────────────────────────────────────────
-- App-specific data per user. Google identity (name/avatar/email) already
-- lives in auth.users; this table is only for preferences we add ourselves.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  favorite_genres text[] not null default '{}',
  theme_preference text check (theme_preference in ('light', 'dark')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user is created (Google
-- sign-in included), seeded from the Google identity's name/avatar.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── library_entries ────────────────────────────────────────────────────
-- My Books / Want to Read. A book can independently be in *both* lists at
-- once (matching the existing app's "Add to My Books" / "Want to Read"
-- being separate toggles), so the unique key includes status — up to one
-- row per (user, book, list). book_data caches the full normalized book
-- (cover, rating, description, etc.) so reloading a signed-in user's
-- library doesn't require re-fetching Open Library.
create table if not exists public.library_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id text not null,
  status text not null check (status in ('my_books', 'want_to_read')),
  read boolean not null default false,
  book_data jsonb not null,
  added_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, book_id, status)
);

create index if not exists library_entries_user_id_idx on public.library_entries (user_id);

alter table public.library_entries enable row level security;

drop policy if exists "library_select_own" on public.library_entries;
create policy "library_select_own" on public.library_entries
  for select using (auth.uid() = user_id);

drop policy if exists "library_insert_own" on public.library_entries;
create policy "library_insert_own" on public.library_entries
  for insert with check (auth.uid() = user_id);

drop policy if exists "library_update_own" on public.library_entries;
create policy "library_update_own" on public.library_entries
  for update using (auth.uid() = user_id);

drop policy if exists "library_delete_own" on public.library_entries;
create policy "library_delete_own" on public.library_entries
  for delete using (auth.uid() = user_id);
