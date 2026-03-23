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

# ポイント

- `monthly_data.company_id` は profiles 経由でも取れるが、RLS のフィルタ用に直接持たせている（competency-cloud の acts_as_tenant と同じ発想）
- 所属ごとの集計は `profiles.department_id` で JOIN して合算する
- `date` は月単位なので `2026-03-01` のように月初で統一するルールにすると集計しやすい
  `profiles` と `company_users` の違い:
- `profiles` — ユーザーの属性情報（名前、所属）
- `company_users` — 認可情報（どの企業にどの権限で所属しているか）
