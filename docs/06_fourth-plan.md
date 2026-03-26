# テナント・アカウント管理画面の実装計画

## Context

system_admin が企業（テナント）の作成・管理、ユーザアカウントの作成を行う管理画面を実装する。
admin/member は 403。

## 仕様

### テナント一覧・作成 `/admin/companies`
- system_admin のみアクセス可能
- 既存テナント一覧をテーブル表示
- 企業名を入力してテナントを作成
- テナント名をクリックで詳細ページに遷移

### テナント詳細 `/admin/companies/[id]`
- テナントの部署管理
  - 部署一覧表示
  - 部署名を入力して追加
  - 部署を削除
- テナントのユーザ管理
  - ユーザ一覧表示（名前、ロール、部署）
    - ロール・部署はプルダウンでインライン編集可能（変更即保存）
  - ユーザ追加フォーム
    - メールアドレス（必須）
    - 名前（必須）
    - パスワード（必須、手動入力）
    - ロール（admin / member）プルダウン
    - 部署プルダウン（そのテナントの部署から選択）

### ユーザ作成の技術的ポイント
- Supabase Auth でユーザを作成するには Admin API（service_role key）が必要
- service_role key はサーバー側でのみ使用（クライアントに露出させない）
- Next.js の Route Handler (`app/api/...`) または Server Action で処理
- 作成フロー: Auth ユーザ作成 → profiles INSERT → company_users INSERT

## 実装内容

### 1. 環境変数追加

**`.env.local`**
- `SUPABASE_SERVICE_ROLE_KEY` を追加（`NEXT_PUBLIC_` なしでサーバー専用）

**`lib/supabase/admin.ts`**（新規）
- service_role key を使う管理用クライアント生成（RLS バイパス）

### 2. サイドバー更新

**`components/modules/Sidebar/Sidebar.tsx`**（修正）
- system_admin のみ「管理」リンクを追加

### 3. テナント一覧・作成ページ

**`app/(dashboard)/admin/companies/page.tsx`**（新規）
- Server Component でテナント一覧取得
- system_admin 以外は `forbidden()`

**`app/(dashboard)/admin/companies/_components/CompanyList/CompanyList.tsx`**（新規）
- テナント一覧テーブル

**`app/(dashboard)/admin/companies/_components/CreateCompanyForm/CreateCompanyForm.tsx`**（新規）
- 企業名入力フォーム + Server Action

### 4. テナント詳細ページ

**`app/(dashboard)/admin/companies/[id]/page.tsx`**（新規）
- Server Component でテナント情報・部署一覧・ユーザ一覧取得

**`app/(dashboard)/admin/companies/[id]/_components/DepartmentSection/DepartmentSection.tsx`**（新規）
- 部署一覧 + 追加フォーム + 削除ボタン

**`app/(dashboard)/admin/companies/[id]/_components/UserSection/UserSection.tsx`**（新規）
- ユーザ一覧テーブル + 追加フォーム
- パスワードは手動入力（必須）

### 5. Server Actions

**`app/(dashboard)/admin/companies/_components/CreateCompanyForm/CreateCompanyForm.actions.ts`**
- `createCompany` — companies テーブルに INSERT

**`app/(dashboard)/admin/companies/[id]/_components/DepartmentSection/DepartmentSection.actions.ts`**
- `createDepartment` — departments テーブルに INSERT
- `deleteDepartment` — departments テーブルから DELETE

**`app/(dashboard)/admin/companies/[id]/_components/UserSection/UserSection.actions.ts`**
- `createUser` — Supabase Admin API でユーザ作成 → profiles, company_users に INSERT

### 6. Repository 追加

**`infra/db/companyRepository.ts`**（既存に追加）
- `createCompany(client, name)` — テナント作成

**`infra/db/departmentRepository.ts`**（既存に追加）
- `createDepartment(client, companyId, name)` — 部署作成
- `deleteDepartment(client, departmentId)` — 部署削除

**`infra/db/profileRepository.ts`**（既存に追加）
- `createProfile(client, { id, companyId, departmentId, name })` — プロフィール作成

**`infra/db/companyUserRepository.ts`**（既存に追加）
- `createCompanyUser(client, { userId, companyId, role })` — ロール作成

### 7. RLS ポリシー追加

現在 INSERT ポリシーがないテーブルに追加が必要：
- `companies` — system_admin のみ INSERT
- `departments` — system_admin のみ INSERT / DELETE
- `profiles` — system_admin のみ INSERT
- `company_users` — system_admin のみ INSERT

ただし service_role key を使う admin クライアントは RLS をバイパスするため、
Server Action 側でロールチェックを行う（二重防御）。
RLS ポリシーは publishable key 経由でのアクセスを防ぐ安全策として追加する。

マイグレーション: `supabase/migrations/003_admin_insert_policies.sql`

## ファイル構成

```
app/(dashboard)/admin/
  companies/
    _components/
      CompanyList/
        CompanyList.tsx
      CreateCompanyForm/
        CreateCompanyForm.tsx
        CreateCompanyForm.actions.ts
    page.tsx
    [id]/
      _components/
        DepartmentSection/
          DepartmentSection.tsx
          DepartmentSection.actions.ts
        UserSection/
          UserSection.tsx
          UserSection.actions.ts
      page.tsx

lib/supabase/
  admin.ts                            # service_role クライアント（新規）

infra/db/
  companyRepository.ts                # createCompany 追加
  departmentRepository.ts             # createDepartment, deleteDepartment 追加
  profileRepository.ts                # createProfile 追加
  companyUserRepository.ts            # createCompanyUser 追加
```

## 実装順序

1. 環境変数 + `lib/supabase/admin.ts`
2. RLS ポリシー追加（マイグレーション）
3. Repository に CREATE/DELETE 関数のテスト → 実装
4. テナント一覧・作成ページ
5. テナント詳細ページ（部署管理）
6. テナント詳細ページ（ユーザ管理）
7. サイドバー更新
8. ブラウザで動作確認

## 確認方法

- `pnpm vitest run` で全テスト通過
- `pnpm build` でビルド成功
- system_admin でログイン → サイドバーから「管理」→ テナント一覧表示
- テナント作成 → 詳細ページで部署追加 → ユーザ作成
- 作成したユーザでログインしてデータが見れることを確認
- admin/member でログイン → `/admin/companies` で 403
