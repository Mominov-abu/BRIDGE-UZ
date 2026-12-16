-- BRIDGE UZ initial Supabase schema
-- Supabase SQL Editor oynasida to'liq ishga tushiring.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  country text,
  city text,
  university text,
  bio text,
  languages text[] not null default '{}',
  interests text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  category text,
  status text not null default 'open' check (status in ('open','in_progress','completed')),
  created_at timestamptz not null default now()
);

create table if not exists public.project_members (
  project_id uuid references public.projects(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  primary key(project_id,user_id)
);

create table if not exists public.connection_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  unique(sender_id,receiver_id),
  check(sender_id <> receiver_id)
);

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text,
  country text,
  application_url text,
  deadline date,
  is_published boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Create a profile automatically when a new auth account is created.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(id,full_name)
  values(new.id,coalesce(new.raw_user_meta_data ->> 'full_name',''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.connection_requests enable row level security;
alter table public.opportunities enable row level security;
alter table public.notifications enable row level security;

-- Profiles: authenticated members can view public profile fields; only owner edits own profile.
create policy "Profiles visible to authenticated users" on public.profiles
for select to authenticated using (true);
create policy "Users insert own profile" on public.profiles
for insert to authenticated with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Projects: authenticated members can browse; owners manage their projects.
create policy "Projects visible to authenticated users" on public.projects
for select to authenticated using (true);
create policy "Owners create projects" on public.projects
for insert to authenticated with check (auth.uid() = owner_id);
create policy "Owners update projects" on public.projects
for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Owners delete projects" on public.projects
for delete to authenticated using (auth.uid() = owner_id);

create policy "Project members visible to authenticated users" on public.project_members
for select to authenticated using (true);
create policy "Users join projects" on public.project_members
for insert to authenticated with check (auth.uid() = user_id);
create policy "Users leave projects" on public.project_members
for delete to authenticated using (auth.uid() = user_id);

create policy "Users view sent or received requests" on public.connection_requests
for select to authenticated using (auth.uid() = sender_id or auth.uid() = receiver_id);
create policy "Users send own requests" on public.connection_requests
for insert to authenticated with check (auth.uid() = sender_id);
create policy "Receiver updates request" on public.connection_requests
for update to authenticated using (auth.uid() = receiver_id) with check (auth.uid() = receiver_id);

create policy "Published opportunities are visible" on public.opportunities
for select to authenticated using (is_published = true);
create policy "Users view own notifications" on public.notifications
for select to authenticated using (auth.uid() = user_id);
create policy "Users update own notifications" on public.notifications
for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists profiles_interests_idx on public.profiles using gin(interests);
create index if not exists profiles_languages_idx on public.profiles using gin(languages);
create index if not exists projects_owner_idx on public.projects(owner_id);
create index if not exists notifications_user_idx on public.notifications(user_id,created_at desc);
