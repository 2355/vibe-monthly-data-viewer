# 店舗成果画面の実装計画

## Context

初期スコープ（ログイン、個人成果画面）が完了した。次フェーズとして店舗成果画面を実装する。
departments（東京店、大阪店）ごとに所属ユーザの月次データを合算し、全店舗のグラフを縦に並列表示する。
admin と system_admin のみアクセス可能。

合わせて共通レイアウト（サイドバー + ヘッダー）を導入し、ログアウトボタンを共通ヘッダーに移動する。

## 仕様

### 店舗成果画面
- URL: `/store-performance`
- 権限: admin, system_admin のみ（member は Next.js 組み込みの 403 ページを表示）
- 表示: department ごとに所属ユーザの monthly_data を合算（SUM）
- UI: 全店舗のグラフを縦に並べる。各店舗ごとに MetricBarChart を再利用
- admin は自 company の店舗のみ（RLS で制御）
- system_admin は company を切り替えるプルダウンで全 company のデータを閲覧可能

### 共通レイアウト
- サイドバー: ページ間のナビゲーション（個人成果、店舗成果）
  - admin/system_admin のみ店舗成果リンクを表示
- ヘッダー: ユーザ名 + ログアウトボタン
- 既存の performance ページの LogoutButton コンポーネントは共通ヘッダーに移動

## 実装内容

### 1. 共通レイアウト

**`app/(dashboard)/layout.tsx`**（新規）
- サイドバー + ヘッダー + メインコンテンツの共通レイアウト
- Server Component でユーザ情報・ロールを取得してサイドバー/ヘッダーに渡す
- `/performance` と `/store-performance` を Route Group `(dashboard)` で束ねる

**`components/modules/Sidebar/Sidebar.tsx`**（新規）
- ナビゲーションリンク（個人成果、店舗成果）
- admin/system_admin のみ店舗成果リンクを表示（ロールを props で受け取る）

**`components/modules/Header/Header.tsx`**（新規）
- ユーザ名表示 + LogoutButton

**`components/modules/Header/LogoutButton/LogoutButton.tsx`**（既存を移動）
- ログアウトボタン + Server Action
- `app/performance/_components/LogoutButton/` から移動

**`app/forbidden.tsx`**（新規）
- Next.js 組み込みの特殊ファイル。`forbidden()` 関数が呼ばれると 403 ステータスとともに表示される
- `/` へのリンクを含む UI

**既存ファイルの変更**
- `app/performance/` → `app/(dashboard)/performance/` に移動
- `app/performance/_components/LogoutButton/` → `components/modules/Header/LogoutButton/` に移動
- `app/performance/page.tsx` からログアウトボタン関連を削除

### 2. Repository 追加

**`infra/db/companyUserRepository.ts`**（新規）
- `getCompanyUser(client, userId)` — ユーザの company_id と role を取得
- テストファースト

**`infra/db/departmentRepository.ts`**（新規）
- `getDepartmentsByCompany(client, companyId)` — company の departments を取得
- テストファースト

**`infra/db/companyRepository.ts`**（新規）
- `getAllCompanies(client)` — 全 company を取得（system_admin 用プルダウン）
- テストファースト

**`infra/db/monthlyDataRepository.ts`**（既存に追加）
- `getMonthlyDataByDepartment(client, departmentId)` — department 所属ユーザの monthly_data を SUM
- SQL: `monthly_data` JOIN `profiles` ON `user_id` WHERE `department_id` = ?, GROUP BY `name, date`
- テストファースト

### 3. 店舗成果ページ

**`app/(dashboard)/store-performance/page.tsx`**（新規）
- Server Component
- ロール確認 → member なら `forbidden()` を呼び出して 403 表示
- admin: 自 company の departments を取得
- system_admin: プルダウンで選択した company の departments を取得（デフォルトは最初の company）
- company 切り替えは searchParams で `?company=xxx` として Server Component で処理

**`app/(dashboard)/store-performance/_components/StoreDashboard/StoreDashboard.tsx`**（新規）
- departments のリストを受け取り、各 department ごとに MetricBarChart を表示
- テストファースト

**`app/(dashboard)/store-performance/_components/CompanySelector/CompanySelector.tsx`**（新規）
- system_admin 用の company 切り替えプルダウン
- `'use client'` で searchParams を書き換えてページを再描画

## ファイル構成

```
app/
  (dashboard)/
    layout.tsx                        # 共通レイアウト（サイドバー + ヘッダー）
    performance/
      _components/
        PerformanceDashboard/         # 既存（移動）
      page.tsx                        # 既存（移動、LogoutButton 削除）
    store-performance/
      _components/
        StoreDashboard/
          StoreDashboard.tsx
          StoreDashboard.test.tsx
        CompanySelector/
          CompanySelector.tsx
      page.tsx
  forbidden.tsx                       # Next.js 組み込み 403 ページ
  login/                              # 既存（そのまま）

components/
  modules/
    Sidebar/
      Sidebar.tsx
    Header/
      Header.tsx
      LogoutButton/
        LogoutButton.tsx              # 既存から移動
        LogoutButton.actions.ts       # 既存から移動
    MetricBarChart/                    # 既存

infra/db/
  companyUserRepository.ts            # 新規
  companyUserRepository.test.ts       # 新規
  departmentRepository.ts             # 新規
  departmentRepository.test.ts        # 新規
  companyRepository.ts                # 新規
  companyRepository.test.ts           # 新規
  monthlyDataRepository.ts            # 追加
  monthlyDataRepository.test.ts       # 追加
```

## 実装順序

1. Repository 層（テスト → 実装）
   - `companyUserRepository`
   - `departmentRepository`
   - `companyRepository`
   - `monthlyDataRepository` に `getMonthlyDataByDepartment` 追加
2. 共通レイアウト
   - `(dashboard)` Route Group 作成、既存ページを移動
   - `Header`（ログアウト統合）
   - `Sidebar`（ナビゲーション）
   - `app/(dashboard)/layout.tsx`
   - 既存 `LogoutButton` 移動
3. 店舗成果ページ
   - `app/forbidden.tsx`（Next.js 組み込み 403 ページ）
   - `StoreDashboard` のテスト → 実装
   - `CompanySelector`（system_admin 用）
   - `app/(dashboard)/store-performance/page.tsx`
4. 動作確認

## 確認方法

- `pnpm vitest run` で全テスト通過
- `pnpm build` でビルド成功
- admin でログイン → サイドバーから店舗成果に遷移 → 東京店・大阪店の合算グラフ表示
- system_admin でログイン → company プルダウンで切り替え可能
- member でログイン → `/store-performance` で 403 表示、サイドバーに店舗成果リンクなし
- 全ページで共通ヘッダーにログアウトボタンが表示される
