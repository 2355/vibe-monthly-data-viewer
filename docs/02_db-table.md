# table schema

```sql
-- 企業
create table companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

-- 所属
create table departments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id),
  name text not null
);

-- プロフィール
create table profiles (
  id uuid primary key references auth.users(id),
  company_id uuid references companies(id),
  department_id uuid references departments(id),
  name text not null
);

-- ユーザーと企業の紐付け（ロール管理）
create table company_users (
  user_id uuid references auth.users(id),
  company_id uuid references companies(id),
  role user_role default 'member',
  primary key (user_id, company_id)
);

-- 月次データ
create table monthly_data (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references companies(id),
  user_id uuid references auth.users(id),
  name text not null,         -- 指標名（売上、客単価 等）
  target numeric,             -- 目標
  actual numeric,             -- 実績
  date date not null           -- 年月（2026-03-01 等）
);

-- ロール定義
create type user_role as enum ('system_admin', 'admin', 'member');
```

# ER 図

```
companies
  ├── company_users ── auth.users
  │     (role)               │
  ├── departments            │
  │     └── profiles ────────┘
  │
  └── monthly_data
        - name (指標名)
        - target / actual
        - date
```

# RLS ポリシー

全テーブルで RLS を有効化する。

```sql
alter table companies enable row level security;
alter table departments enable row level security;
alter table profiles enable row level security;
alter table company_users enable row level security;
alter table monthly_data enable row level security;

-- ======================
-- companies
-- ======================
-- admin: 自 company のみ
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

-- system_admin: 全 company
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
-- admin: 自 company 内の部署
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

-- system_admin: 全部署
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
-- member: 自分のプロフィールのみ
create policy "users can view own profile"
  on profiles for select
  using (id = auth.uid());

-- admin: 自 company 内の全プロフィール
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

-- system_admin: 全プロフィール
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
-- member: 自分の所属情報のみ
create policy "users can view own membership"
  on company_users for select
  using (user_id = auth.uid());

-- NOTE: admin/system_admin 用のポリシーは company_users が自身を参照して
-- 無限再帰になるため定義しない。将来ユーザ管理画面で必要になったら
-- security_definer 関数を使って RLS をバイパスするヘルパーを作る。

-- ======================
-- monthly_data
-- ======================
-- member: 自分のデータのみ
create policy "members can view own data"
  on monthly_data for select
  using (user_id = auth.uid());

-- admin: 自 company 内の全データ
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

-- system_admin: 全データ
create policy "system_admin can view all data"
  on monthly_data for select
  using (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );

-- system_admin のみ INSERT 可能（CSV 入稿用）
create policy "system_admin can insert data"
  on monthly_data for insert
  with check (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );

-- ======================
-- 管理画面用 INSERT / DELETE ポリシー（system_admin のみ）
-- ======================
-- NOTE: 管理画面では service_role key（RLS バイパス）を使うため、
-- これらのポリシーは publishable key 経由でのアクセスを防ぐ安全策。

create policy "system_admin can create companies"
  on companies for insert
  with check (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );

create policy "system_admin can create departments"
  on departments for insert
  with check (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );

create policy "system_admin can delete departments"
  on departments for delete
  using (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );

create policy "system_admin can create profiles"
  on profiles for insert
  with check (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );

create policy "system_admin can create company_users"
  on company_users for insert
  with check (
    exists (
      select 1 from company_users cu
      where cu.user_id = auth.uid()
        and cu.role = 'system_admin'
    )
  );

-- ======================
-- 管理画面用 UPDATE ポリシー（system_admin のみ）
-- ======================

create policy "system_admin can update company_users"
  on company_users for update
  using (
    exists (
      select 1 from company_users cu
      where cu.user_id = auth.uid()
        and cu.role = 'system_admin'
    )
  );

create policy "system_admin can update profiles"
  on profiles for update
  using (
    exists (
      select 1 from company_users
      where company_users.user_id = auth.uid()
        and company_users.role = 'system_admin'
    )
  );
```

# ポイント

- `monthly_data.company_id` は profiles 経由でも取れるが、RLS のフィルタ用に直接持たせている（competency-cloud の acts_as_tenant と同じ発想）
- 所属ごとの集計は `profiles.department_id` で JOIN して合算する
- `date` は月単位なので `2026-03-01` のように月初で統一するルールにすると集計しやすい
  `profiles` と `company_users` の違い:
- `profiles` — ユーザーの属性情報（名前、所属）
- `company_users` — 認可情報（どの企業にどの権限で所属しているか）
