# CSV データ入稿画面の実装計画

## Context

月次データを CSV ファイルでアップロードする機能を実装する。
system_admin と admin のみアクセス可能。member は 403。

## 仕様

- URL: `/data-import`
- 権限: system_admin, admin のみ（member は `forbidden()`）
- CSV フォーマット:
  ```csv
  date,user_id,name,target,actual
  2026-01-01,xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx,売上,5000,4200
  2026-01-01,xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx,客単価,100,85
  ```
- user_id は UUID で指定
- company の特定: ファイル名を `{company_name}_{date}.csv` とし、`{company_name}` に一致する company のデータとして扱う
  - 例: `デモ株式会社_2026-03.csv`
  - company_name が見つからない場合はエラー
- 重複データ（同じ user_id + date + name）は上書き（UPSERT）
- admin は自 company のデータのみ入稿可能（ファイル名の company が自 company と一致するかチェック）
- system_admin は全 company のデータを入稿可能

## 実装内容

### 1. DB 変更

**ユニーク制約の追加**（UPSERT のため）
- `monthly_data` に `(company_id, user_id, name, date)` のユニーク制約を追加
- マイグレーション: `supabase/migrations/004_monthly_data_upsert.sql`

**RLS ポリシー追加**
- admin が自 company の monthly_data に INSERT/UPDATE できるポリシーを追加

### 2. Repository 追加

**`infra/db/monthlyDataRepository.ts`**（既存に追加）
- `upsertMonthlyData(client, rows)` — monthly_data に UPSERT（onConflict で上書き）
- テストファースト

**`infra/db/companyRepository.ts`**（既存に追加）
- `getCompanyByName(client, name)` — company_name で company を検索
- テストファースト

### 3. CSV パース

**`lib/csv/parseMonthlyDataCsv.ts`**（新規）
- CSV 文字列をパースして `{ date, user_id, name, target, actual }[]` に変換
- バリデーション: 必須カラムの存在、date 形式、UUID 形式、数値チェック
- テストファースト

### 4. ページ・コンポーネント

**`app/(dashboard)/data-import/page.tsx`**（新規）
- Server Component
- ロール確認 → member なら `forbidden()`

**`app/(dashboard)/data-import/_components/CsvUploadForm/CsvUploadForm.tsx`**（新規）
- `'use client'` ファイルアップロードフォーム
- ファイル選択 → アップロードボタン
- 結果表示（成功行数 or エラーメッセージ）

**`app/(dashboard)/data-import/_components/CsvUploadForm/CsvUploadForm.actions.ts`**（新規）
- Server Action でファイルを受け取り処理:
  1. ファイル名から company_name を抽出
  2. company_name で company を検索
  3. admin の場合、自 company と一致するかチェック
  4. CSV をパース・バリデーション
  5. monthly_data に UPSERT

### 5. サイドバー更新

**`components/modules/Sidebar/Sidebar.tsx`**（修正）
- system_admin, admin に「データ入稿」リンクを追加

## ファイル構成

```
app/(dashboard)/data-import/
  _components/
    CsvUploadForm/
      CsvUploadForm.tsx
      CsvUploadForm.actions.ts
  page.tsx

lib/csv/
  parseMonthlyDataCsv.ts
  parseMonthlyDataCsv.test.ts

infra/db/
  monthlyDataRepository.ts           # upsertMonthlyData 追加
  monthlyDataRepository.test.ts      # テスト追加
  companyRepository.ts               # getCompanyByName 追加
  companyRepository.test.ts          # テスト追加

supabase/migrations/
  004_monthly_data_upsert.sql        # ユニーク制約 + admin INSERT/UPDATE ポリシー
```

## 実装順序

1. DB 変更（ユニーク制約 + RLS ポリシー）
2. `lib/csv/parseMonthlyDataCsv` のテスト → 実装
3. `companyRepository` に `getCompanyByName` のテスト → 実装
4. `monthlyDataRepository` に `upsertMonthlyData` のテスト → 実装
5. `CsvUploadForm` + Server Action
6. `app/(dashboard)/data-import/page.tsx`
7. サイドバー更新
8. ブラウザで動作確認

## 確認方法

- `pnpm vitest run` で全テスト通過
- `pnpm build` でビルド成功
- system_admin でログイン → サイドバーから「データ入稿」→ CSV アップロード → データが反映
- admin でログイン → 自 company の CSV のみアップロード可能、他 company はエラー
- member でログイン → `/data-import` で 403
- 同じデータを再アップロード → 上書きされることを確認
