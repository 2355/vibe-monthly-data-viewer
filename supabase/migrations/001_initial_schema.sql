-- ロール定義
create type user_role as enum ('system_admin', 'admin', 'member');

-- 企業
create table companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

-- 所属
create table departments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  name text not null
);

-- プロフィール
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  company_id uuid not null references companies(id),
  department_id uuid references departments(id),
  name text not null
);

-- ユーザーと企業の紐付け（ロール管理）
create table company_users (
  user_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  role user_role not null default 'member',
  primary key (user_id, company_id)
);

-- 月次データ
create table monthly_data (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target numeric not null,
  actual numeric not null,
  date date not null
);

-- インデックス
create index on monthly_data(user_id, company_id, date);

-- ======================
-- RLS 有効化
-- ======================
alter table companies enable row level security;
alter table departments enable row level security;
alter table profiles enable row level security;
alter table company_users enable row level security;
alter table monthly_data enable row level security;

-- ======================
-- companies
-- ======================
create policy "admins can view own company"
  on companies for select
  using (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.company_id = companies.id
        and company_users.role = 'admin'
    )
  );

create policy "system_admin can view all companies"
  on companies for select
  using (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );

-- ======================
-- departments
-- ======================
create policy "admins can view own company departments"
  on departments for select
  using (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.company_id = departments.company_id
        and company_users.role = 'admin'
    )
  );

create policy "system_admin can view all departments"
  on departments for select
  using (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );

-- ======================
-- profiles
-- ======================
create policy "users can view own profile"
  on profiles for select
  using (id = auth.uid());

create policy "admins can view own company profiles"
  on profiles for select
  using (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.company_id = profiles.company_id
        and company_users.role = 'admin'
    )
  );

create policy "system_admin can view all profiles"
  on profiles for select
  using (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );

-- ======================
-- company_users
-- ======================
create policy "users can view own membership"
  on company_users for select
  using (user_id = auth.uid());

-- NOTE: admin/system_admin 用のポリシーは company_users が自身を参照して
-- 無限再帰になるため定義しない。将来ユーザ管理画面で必要になったら
-- security_definer 関数を使って RLS をバイパスするヘルパーを作る。

-- ======================
-- monthly_data
-- ======================
create policy "members can view own data"
  on monthly_data for select
  using (user_id = auth.uid());

create policy "admins can view own company data"
  on monthly_data for select
  using (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.company_id = monthly_data.company_id
        and company_users.role = 'admin'
    )
  );

create policy "system_admin can view all data"
  on monthly_data for select
  using (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );

create policy "system_admin can insert data"
  on monthly_data for insert
  with check (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );
