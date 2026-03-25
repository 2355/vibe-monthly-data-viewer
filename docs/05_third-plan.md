# 個人成果画面の拡張（従業員選択）

## Context

現状の個人成果画面はログインユーザ自身のデータのみ表示する。
admin/system_admin が従業員を選択して他のユーザのデータを閲覧できるように拡張する。

## 仕様

- URL: `/performance?user=xxx`（`&company=xxx` は system_admin のみ）
- member: ドロップダウンなし（自分のデータのみ、今まで通り）
- admin: 自 company の従業員ドロップダウンで選択可能
- system_admin: company ドロップダウン → 選んだ company の従業員ドロップダウン（2段階）
- デフォルトはログインユーザ自身のデータを表示
- searchParams で切り替え（store-performance の CompanySelector と同じパターン）

### searchParams の挙動（admin/system_admin の場合）

| パラメータ | 挙動 |
|---|---|
| なし | 自分のデータ |
| `?user=xxx` | 指定ユーザのデータ（company は user の profiles.company_id から自動判定） |
| `?company=xxx` | 自分のデータ（company プルダウンだけ切り替わる） |
| `?company=xxx&user=yyy` | 指定ユーザのデータ |

## 実装内容

### 1. Repository 追加

**`infra/db/profileRepository.ts`**（既存に追加）
- `getProfilesByCompany(client, companyId)` — company 内の全プロフィールを取得
- テストファースト

### 2. コンポーネント

**`app/(dashboard)/performance/_components/UserSelector/UserSelector.tsx`**（新規）
- `'use client'` で searchParams を書き換え
- admin: 従業員プルダウンのみ
- system_admin: company プルダウン + 従業員プルダウン
- company 変更時に user パラメータをリセット

### 3. ページ修正

**`app/(dashboard)/performance/page.tsx`**（修正）
- searchParams から `user` と `company` を取得
- admin/system_admin の場合:
  - `user` パラメータがあれば指定ユーザのデータを表示
  - なければ自分のデータを表示
- member の場合: searchParams は無視して自分のデータのみ
- プロフィール一覧を UserSelector に渡す

## ファイル構成

```
app/(dashboard)/performance/
  _components/
    PerformanceDashboard/             # 既存
    UserSelector/
      UserSelector.tsx                # 新規
  page.tsx                            # 修正

infra/db/
  profileRepository.ts                # getProfilesByCompany 追加
  profileRepository.test.ts           # テスト追加
```

## 実装順序

1. `profileRepository` に `getProfilesByCompany` のテスト → 実装
2. `UserSelector` コンポーネント作成
3. `performance/page.tsx` を拡張
4. ブラウザで動作確認

## 確認方法

- `pnpm vitest run` で全テスト通過
- `pnpm build` でビルド成功
- member でログイン → ドロップダウンが表示されない、自分のデータのみ
- admin でログイン → 従業員プルダウンで鈴木花子のデータを確認可能
- system_admin でログイン → company プルダウン → 従業員プルダウンの2段階で選択可能
