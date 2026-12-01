-- FreshMind schema for Supabase PostgreSQL
-- Run in the Supabase SQL editor. Enable Authentication → Providers → "Anonymous sign-ins".

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  name text not null default 'Alex',
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.ingredients (
  id uuid primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  category text not null check (category in ('Vegetables','Fruits','Dairy','Meat','Eggs','Other')),
  quantity numeric not null check (quantity > 0),
  unit text not null check (unit in ('pieces','grams','kilograms','milliliters','liters','bottles','packs')),
  purchase_date date not null,
  expiry_date date not null,
  expiry_is_estimated boolean not null default true,
  storage_location text not null,
  image_url text,
  confidence numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ingredients_user_expiry on public.ingredients(user_id, expiry_date);

create table if not exists public.recipes (
  id text primary key,
  name text not null,
  description text,
  image_url text,
  cooking_time int,
  difficulty text,
  ingredients jsonb not null default '[]',
  instructions jsonb not null default '[]',
  category text,
  created_at timestamptz not null default now()
);

create table if not exists public.inventory_logs (
  id uuid primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  ingredient_id uuid,
  ingredient_name text not null,
  category text not null,
  unit text not null,
  action text not null check (action in ('added','used','deleted','expired','adjusted')),
  quantity_changed numeric not null,
  weight_g numeric not null default 0,
  value_usd numeric not null default 0,
  was_expiring boolean not null default false,
  recipe_id text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists logs_user_created on public.inventory_logs(user_id, created_at desc);

create table if not exists public.scan_sessions (
  id uuid primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  image_url text,
  status text not null default 'completed',
  recognized_items jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  id uuid primary key,
  user_id uuid not null unique references public.users(id) on delete cascade,
  dietary_preferences text[] not null default '{}',
  allergies text[] not null default '{}',
  favorite_categories text[] not null default '{}',
  cooking_time_preference text not null default 'any'
);

-- Row Level Security: every user only sees their own rows
alter table public.users enable row level security;
alter table public.ingredients enable row level security;
alter table public.inventory_logs enable row level security;
alter table public.scan_sessions enable row level security;
alter table public.user_preferences enable row level security;
alter table public.recipes enable row level security;

create policy "own profile" on public.users for all using (id = auth.uid()) with check (id = auth.uid());
create policy "own ingredients" on public.ingredients for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own logs" on public.inventory_logs for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own scans" on public.scan_sessions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own prefs" on public.user_preferences for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "recipes readable" on public.recipes for select using (true);

-- Private bucket for fridge photos; files live under <uid>/<scan-id>.jpg
insert into storage.buckets (id, name, public) values ('scan-images', 'scan-images', false) on conflict do nothing;
create policy "own scan images" on storage.objects for all
  using (bucket_id = 'scan-images' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'scan-images' and (storage.foldername(name))[1] = auth.uid()::text);
