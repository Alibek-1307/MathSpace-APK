-- ============================================================================
-- MathSpace v22 — Supabase PostgreSQL baza, RLS, Telegram Tasdiqlash va To'lov
-- ============================================================================
-- Supabase -> SQL Editor -> New query -> barcha kodni joylashtirib "Run" bosing.
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  tg_username text not null default '',
  tg_verified boolean not null default false,
  tg_chat_id text not null default '',
  phone text not null default '',
  phone_verified boolean not null default false,
  phone_verified_at timestamptz,
  avatar text not null default '',
  plan text not null default 'free',
  plan_expires_at timestamptz,
  completed jsonb not null default '[]'::jsonb,
  study_steps jsonb not null default '{}'::jsonb,
  quiz_attempts integer not null default 0,
  quiz_best_pct integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists tg_verified boolean not null default false;
alter table public.profiles add column if not exists tg_chat_id text not null default '';
alter table public.profiles add column if not exists phone_verified boolean not null default false;
alter table public.profiles add column if not exists phone_verified_at timestamptz;
alter table public.profiles add column if not exists plan text not null default 'free';
alter table public.profiles add column if not exists plan_expires_at timestamptz;
alter table public.profiles add column if not exists is_admin boolean not null default false;

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

create or replace function public.protect_profile_plan()
returns trigger
language plpgsql
as $$
begin
  if current_setting('request.jwt.claim.role', true) = 'authenticated' then
    new.plan := old.plan;
    new.plan_expires_at := old.plan_expires_at;
    new.is_admin := old.is_admin;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_plan on public.profiles;
create trigger trg_protect_profile_plan
  before update on public.profiles
  for each row execute procedure public.protect_profile_plan();

create table if not exists public.tg_contact_verifications (
  token text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending',
  expected_phone text not null default '',
  expected_tg_username text not null default '',
  error_message text not null default '',
  phone text not null default '',
  tg_username text not null default '',
  tg_chat_id text not null default '',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '10 minutes'),
  verified_at timestamptz
);

alter table public.tg_contact_verifications add column if not exists expected_phone text not null default '';
alter table public.tg_contact_verifications add column if not exists expected_tg_username text not null default '';
alter table public.tg_contact_verifications add column if not exists error_message text not null default '';

create index if not exists idx_tg_contact_verif_user on public.tg_contact_verifications(user_id);
alter table public.tg_contact_verifications enable row level security;

drop policy if exists "tg_contact_select_own" on public.tg_contact_verifications;
create policy "tg_contact_select_own" on public.tg_contact_verifications for select using (auth.uid() = user_id);

drop policy if exists "tg_contact_insert_own" on public.tg_contact_verifications;
create policy "tg_contact_insert_own" on public.tg_contact_verifications for insert with check (auth.uid() = user_id);

drop policy if exists "tg_contact_delete_own" on public.tg_contact_verifications;
create policy "tg_contact_delete_own" on public.tg_contact_verifications for delete using (auth.uid() = user_id);

create table if not exists public.payment_requests (
  token text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('pro', 'premium')),
  cycle text not null default 'monthly' check (cycle in ('monthly', 'yearly')),
  months integer not null default 1 check (months >= 1 and months <= 36),
  amount_uzs integer not null,
  status text not null default 'pending' check (status in ('pending', 'awaiting_admin', 'approved', 'rejected')),
  tg_chat_id text not null default '',
  tg_username text not null default '',
  receipt_file_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  approved_at timestamptz
);

alter table public.payment_requests add column if not exists months integer not null default 1;
create index if not exists idx_payment_requests_user on public.payment_requests(user_id);
alter table public.payment_requests enable row level security;

drop policy if exists "pay_select_own" on public.payment_requests;
create policy "pay_select_own" on public.payment_requests for select using (auth.uid() = user_id);

drop policy if exists "pay_insert_own" on public.payment_requests;
create policy "pay_insert_own" on public.payment_requests for insert with check (auth.uid() = user_id);

create or replace function public.handle_new_mathspace_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id, full_name, email, tg_username, phone, plan,
    completed, study_steps, quiz_attempts, quiz_best_pct
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    '',
    '',
    'free',
    coalesce(new.raw_user_meta_data -> 'guest_completed', '[]'::jsonb),
    coalesce(new.raw_user_meta_data -> 'guest_study_steps', '{}'::jsonb),
    coalesce((new.raw_user_meta_data ->> 'guest_quiz_attempts')::integer, 0),
    coalesce((new.raw_user_meta_data ->> 'guest_quiz_best_pct')::integer, 0)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_mathspace_user();

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is null then
    raise exception 'Avval tizimga kiring.';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

grant execute on function public.delete_my_account() to authenticated;
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.tg_contact_verifications to authenticated;
grant select, insert on public.payment_requests to authenticated;
grant all on public.profiles to service_role;
grant all on public.tg_contact_verifications to service_role;
grant all on public.payment_requests to service_role;

-- 4b. Ilovaga tashriflar statistikasi (Web / APK / Desktop)
create table if not exists public.app_visits (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null,
  platform text not null check (platform in ('web', 'apk', 'desktop')),
  visited_at timestamptz not null default now()
);
create index if not exists idx_app_visits_time on public.app_visits(visited_at desc);
alter table public.app_visits enable row level security;
drop policy if exists "visits_insert_all" on public.app_visits;
create policy "visits_insert_all" on public.app_visits for insert to anon, authenticated with check (true);
grant insert on public.app_visits to anon, authenticated;
grant all on public.app_visits to service_role;


-- 4c. Premium Sovg'a Kitoblar jadvali (Admin qo'shadi, Premium va Admin ko'radi)
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  author text not null default 'MathSpace',
  category text not null default 'Algebra',
  pages integer not null default 0,
  badge text not null default 'SOVG‘A',
  cover_url text not null default '',
  file_url text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_books_created_at on public.books(created_at desc);
alter table public.books enable row level security;

drop policy if exists "books_select_premium_or_admin" on public.books;
create policy "books_select_premium_or_admin"
  on public.books for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and (
          p.is_admin = true
          or (p.plan = 'premium' and (p.plan_expires_at is null or p.plan_expires_at > now()))
        )
    )
  );

drop policy if exists "books_insert_admin" on public.books;
create policy "books_insert_admin"
  on public.books for insert
  to authenticated
  with check (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );

drop policy if exists "books_update_admin" on public.books;
create policy "books_update_admin"
  on public.books for update
  to authenticated
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  )
  with check (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );

drop policy if exists "books_delete_admin" on public.books;
create policy "books_delete_admin"
  on public.books for delete
  to authenticated
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );

grant select, insert, update, delete on public.books to authenticated;
grant all on public.books to service_role;

notify pgrst, 'reload schema';
