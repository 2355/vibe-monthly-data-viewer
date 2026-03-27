# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
pnpm dev              # 開発サーバー起動
pnpm build            # プロダクションビルド
pnpm lint             # ESLint 実行（flat config）
npx vitest run        # テスト全件実行
npx vitest run <path> # 単一テスト実行（例: npx vitest run lib/csv/parseMonthlyDataCsv.test.ts）
npx vitest            # ウォッチモード
npx supabase start    # ローカル Supabase 起動
npx supabase db reset # マイグレーション再適用 + seed
```

## Architecture

Next.js 16 (App Router) + Supabase (Auth / PostgreSQL) のマルチテナント月次データ可視化アプリ。

### レイヤー構成

- **`app/`** — ルーティング・ページ・Server Actions。`(dashboard)/` は認証必須のルートグループ
- **`infra/db/`** — Repository パターンによるデータアクセス層。Supabase クライアントを受け取る純粋関数群
- **`lib/supabase/`** — Supabase クライアント生成（`server.ts`: cookie ベース認証用、`admin.ts`: service_role で RLS バイパス）
- **`lib/supabase/types.ts`** — `supabase gen types` で自動生成された DB 型定義
- **`components/ui/`** — shadcn/ui コンポーネント（base-nova スタイル）
- **`components/modules/`** — アプリ固有の UI モジュール
- **`proxy.ts`** — Next.js middleware。未認証→`/login` リダイレクト

### 認証・認可

- Supabase Auth（メール/パスワード）
- ロール: `system_admin`（全テナント管理）/ `admin`（自テナント管理）/ `member`（自分のデータ閲覧）
- ロールは `company_users` テーブルで管理、RLS で行レベルアクセス制御

### データフロー

- CSV 入稿 → `parseMonthlyDataCsv` でパース → `monthlyDataRepository.upsertMonthlyData` で DB 保存
- 個人成果: `monthlyDataRepository.getMonthlyDataByUser`
- 店舗成果: `monthlyDataRepository.getMonthlyDataByDepartment`（Supabase RPC）

### テスト

- Vitest + React Testing Library + jsdom
- Repository テスト（`infra/db/*.test.ts`）は Supabase クライアントをモック
- コンポーネントテスト（`*.test.tsx`）は Testing Library でレンダリングテスト

## DB マイグレーション

`supabase/migrations/` に SQL ファイルを連番で配置。スキーマ詳細は `docs/02_db-table.md` を参照。
