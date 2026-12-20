-- Run this in your Supabase SQL Editor to enable Google User Workspaces & Private File Vaults

create table if not exists workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  communications jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table workspaces enable row level security;

create policy "Users manage own workspace"
  on workspaces for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('private-vault', 'private-vault', false)
on conflict (id) do nothing;

create policy "Users manage own private files"
  on storage.objects for all
  to authenticated
  using (
    bucket_id = 'private-vault'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'private-vault'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create table if not exists user_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id text,
  file_name text not null,
  storage_path text not null,
  file_type text not null,
  size_bytes bigint,
  created_at timestamptz not null default now()
);

alter table user_files enable row level security;

create policy "Users manage own file records"
  on user_files for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
