-- ============================================================
-- 安吉旅行攻略 · Supabase 数据库初始化
-- 在 Supabase 项目 → SQL Editor → 粘贴并运行
-- ============================================================

-- 1. 用户档案（自动随 auth.users 创建）
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now()
);

-- 注册时自动创建 profile
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, split_part(new.email, '@', 1))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. 印章（打卡照片）
create table if not exists public.stamps (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  image_url text,
  collected_at timestamptz not null default now(),
  primary key (id, user_id)
);

-- 3. 隐藏印章
create table if not exists public.hidden_stamps (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  collected_at timestamptz not null default now(),
  primary key (id, user_id)
);

-- 4. 回忆条目
create table if not exists public.memory_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  content text not null default '',
  emoji text default '📸',
  entry_date date not null default current_date,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_memory_user on public.memory_entries(user_id, entry_date desc);

-- 5. 自定义出发清单
create table if not exists public.checklist_items (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  category text not null,
  checked boolean not null default false,
  sort_order int not null default 0,
  primary key (id, user_id)
);

-- 6. 自定义行程
create table if not exists public.custom_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day int not null,
  slot text not null check (slot in ('morning','afternoon','evening')),
  sort_order int not null default 0,
  time text not null,
  title text not null,
  description text not null default '',
  location text,
  tips text,
  type text not null default 'activity',
  attraction_id text,
  checked boolean not null default false
);

create index if not exists idx_custom_activities_user
  on public.custom_activities(user_id, day, slot, sort_order);

-- ============================================================
-- 行级安全（RLS）—— 每个用户只能访问自己的数据
-- ============================================================
alter table public.profiles enable row level security;
alter table public.stamps enable row level security;
alter table public.hidden_stamps enable row level security;
alter table public.memory_entries enable row level security;
alter table public.checklist_items enable row level security;
alter table public.custom_activities enable row level security;

-- profiles
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- stamps
create policy "stamps_all_own" on public.stamps
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- hidden_stamps
create policy "hidden_stamps_all_own" on public.hidden_stamps
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- memory_entries
create policy "memory_all_own" on public.memory_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- checklist_items
create policy "checklist_all_own" on public.checklist_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- custom_activities
create policy "custom_activities_all_own" on public.custom_activities
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- Storage：在 Supabase → Storage 创建 bucket "memories"（公开读）
-- 然后执行以下策略：
-- ============================================================
-- create policy "memories_read_public" on storage.objects
--   for select using (bucket_id = 'memories');
-- create policy "memories_upload_own" on storage.objects
--   for insert with check (
--     bucket_id = 'memories' and auth.uid() = owner
--   );
-- create policy "memories_update_own" on storage.objects
--   for update using (bucket_id = 'memories' and auth.uid() = owner);
-- create policy "memories_delete_own" on storage.objects
--   for delete using (bucket_id = 'memories' and auth.uid() = owner);
