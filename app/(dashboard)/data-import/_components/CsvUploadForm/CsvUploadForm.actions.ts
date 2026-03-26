"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCompanyUser } from "@/infra/db/companyUserRepository";
import { getCompanyByName } from "@/infra/db/companyRepository";
import { upsertMonthlyData } from "@/infra/db/monthlyDataRepository";
import { parseMonthlyDataCsv } from "@/lib/csv/parseMonthlyDataCsv";

function extractCompanyName(fileName: string): string | null {
  // {company_name}_{date}.csv → company_name を抽出
  const match = fileName.match(/^(.+?)_[^_]+\.csv$/);
  return match?.[1] ?? null;
}

export async function uploadCsvAction(
  _prevState: { error: string; successCount: number },
  formData: FormData
) {
  const file = formData.get("file") as File | null;

  if (!file || file.size === 0) {
    return { error: "ファイルを選択してください", successCount: 0 };
  }

  // ファイル名から company_name を抽出
  const companyName = extractCompanyName(file.name);
  if (!companyName) {
    return {
      error:
        "ファイル名は「{企業名}_{日付}.csv」の形式にしてください（例: デモ株式会社_2026-03.csv）",
      successCount: 0,
    };
  }

  // 認証チェック
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "認証エラー", successCount: 0 };
  }

  const companyUser = await getCompanyUser(supabase, user.id);

  // macOS はファイル名を NFD で保存するため、DB の NFC と一致しない場合がある
  const normalizedCompanyName = companyName.normalize("NFC");

  // company を検索
  const adminClient = createAdminClient();
  let company: { id: string; name: string };
  try {
    company = await getCompanyByName(adminClient, normalizedCompanyName);
  } catch {
    return {
      error: `企業「${normalizedCompanyName}」が見つかりません`,
      successCount: 0,
    };
  }

  // admin は自 company のみ
  if (companyUser.role === "admin" && companyUser.company_id !== company.id) {
    return {
      error: "自分の所属企業のデータのみアップロードできます",
      successCount: 0,
    };
  }

  // CSV パース
  const csvText = await file.text();
  let rows;
  try {
    rows = parseMonthlyDataCsv(csvText);
  } catch (e) {
    return {
      error: `CSV パースエラー: ${(e as Error).message}`,
      successCount: 0,
    };
  }

  if (rows.length === 0) {
    return { error: "CSVにデータ行がありません", successCount: 0 };
  }

  // company_id を付与して UPSERT
  const dataRows = rows.map((row) => ({
    company_id: company.id,
    user_id: row.user_id,
    name: row.name,
    target: row.target,
    actual: row.actual,
    date: row.date,
  }));

  try {
    await upsertMonthlyData(adminClient, dataRows);
  } catch (e) {
    return {
      error: `データ保存エラー: ${(e as Error).message}`,
      successCount: 0,
    };
  }

  return { error: "", successCount: rows.length };
}
