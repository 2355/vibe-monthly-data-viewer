# 初期実装計画

## スコープ

以下の3つを初期スコープとする。

1. Supabase セットアップ（テーブル作成、RLS、シードデータ）
2. ログイン画面
3. 個人成果画面

system_admin 画面・店舗成果画面・CSV 入稿は次フェーズで対応する。
テナントやユーザの作成は SQL / Supabase Admin API で直接行い、管理画面は作らない。

## ディレクトリ構成

```
app/
  login/
    _components/
      LoginForm/
        LoginForm.tsx                 # 'use client' ログインフォーム
        LoginForm.actions.ts          # 'use server' login/logout
        LoginForm.test.tsx
    page.tsx
  performance/
    _components/
      PerformanceDashboard/
        PerformanceDashboard.tsx       # 'use client' メトリクス振り分け + 表示
        PerformanceDashboard.test.tsx
    page.tsx
  page.tsx                            # / → /performance にリダイレクト
  globals.css
  layout.tsx

components/
  ui/                                 # shadcn/ui 生成先
  modules/
    MetricBarChart/
      MetricBarChart.tsx              # 'use client' 汎用棒グラフ
      MetricBarChart.test.tsx

infra/
  db/
    monthlyDataRepository.ts          # getMonthlyDataByUser()
    profileRepository.ts              # getProfile()

lib/
  supabase/
    server.ts                         # Server Component / Server Actions 用クライアント生成
    browser.ts                        # Client Component 用クライアント生成
    types.ts                          # supabase gen types 出力先

proxy.ts                              # 認証ゲート（Next.js 16 では middleware.ts ではなく proxy.ts）
supabase/
  migrations/001_initial_schema.sql   # DDL + RLS
  seed.sql                            # 開発用シードデータ
vitest.config.ts
```

## 設計方針

### ルーティング

- Route Groups は使わない（現時点では2画面のみで不要）
- 画面固有のコンポーネントは `app/xxx/_components/` にコロケーション

### コンポーネント分類

- `components/ui/` — shadcn/ui が生成するプリミティブ（Button, Input, Card 等）
- `components/modules/` — 複数画面から使われる共通コンポーネント（MetricBarChart 等）
- `app/xxx/_components/` — その画面でしか使わないコンポーネント

### 命名規則

- ルーティングに関わるディレクトリ: kebab-case（URL にマッピングされるため）
- コンポーネントディレクトリ・ファイル: UpperCamelCase
- その他のディレクトリ・ファイル: camelCase

### データ取得

- Server Component でデータを取得し、Client Component に props で渡す
- DB クエリは `infra/db/` の Repository に切り出す（Supabase クライアントを引数で受け取り、テスト時に mock 差し替え可能）

### 型定義

- Supabase 生成型（`lib/supabase/types.ts`）をそのまま使う
- アプリ固有の型が必要になったら `infra/db/` から export する形で追加

### 認証

- `proxy.ts` で未認証ユーザを `/login` にリダイレクト（楽観的チェック）
- Server Component 内でも `supabase.auth.getUser()` で再確認（二重防御）
- Server Actions（`LoginForm.actions.ts`）でログイン・ログアウト処理

### RLS

詳細は `docs/02_db-table.md` を参照。

## テスト方針

- Vitest でテストファースト（TDD）
- Repository 層: Supabase クライアントを mock してユニットテスト
- チャートコンポーネント: Testing Library で表示確認
- Server Actions: ユニットテスト不要（mock だらけになるため）。E2E でカバー

## 実装順序

### Phase 1: 基盤セットアップ

- `@supabase/supabase-js`, `@supabase/ssr` インストール
- `vitest`, `@vitejs/plugin-react` インストール
- `shadcn init` + 必要なコンポーネント追加
- `.env.local` に Supabase URL と Anon Key を設定
- `vitest.config.ts` 作成

### Phase 2: DB セットアップ

- `supabase init`
- `supabase/migrations/001_initial_schema.sql` 作成（DDL + RLS）
- Supabase に適用
- `supabase/seed.sql` 作成・適用
- `supabase gen types typescript` で型生成

### Phase 3: 認証

- `lib/supabase/server.ts` 実装
- `lib/supabase/browser.ts` 実装
- `proxy.ts` 実装
- `LoginForm.actions.ts` 実装
- `LoginForm.tsx` 実装
- `app/login/page.tsx` 実装

### Phase 4: 個人成果画面

- `infra/db/profileRepository.ts` のテスト → 実装
- `infra/db/monthlyDataRepository.ts` のテスト → 実装
- `MetricBarChart.tsx` のテスト → 実装
- `PerformanceDashboard.tsx` のテスト → 実装
- `app/performance/page.tsx` 実装
- `app/page.tsx` を `/performance` へリダイレクト
