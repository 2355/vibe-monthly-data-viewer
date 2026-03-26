"use client";

import { useActionState } from "react";
import { uploadCsvAction } from "./CsvUploadForm.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CsvUploadForm() {
  const [state, formAction, isPending] = useActionState(uploadCsvAction, {
    error: "",
    successCount: 0,
  });

  return (
    <form action={formAction} className="flex flex-col gap-4 max-w-md">
      <div className="flex flex-col gap-2">
        <Label htmlFor="file">CSV ファイル</Label>
        <Input id="file" name="file" type="file" accept=".csv" required />
        <p className="text-xs text-muted-foreground">
          ファイル名: {"{企業名}_{日付}.csv"}（例: デモ株式会社_2026-03.csv）
        </p>
      </div>
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "アップロード中..." : "アップロード"}
      </Button>
      {state.error !== "" && (
        <p className="text-sm text-destructive">{state.error}</p>
      )}
      {state.successCount > 0 && (
        <p className="text-sm text-green-700">
          {state.successCount} 件のデータをアップロードしました
        </p>
      )}
    </form>
  );
}
