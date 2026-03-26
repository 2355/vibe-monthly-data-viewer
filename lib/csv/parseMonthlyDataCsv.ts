export type MonthlyDataCsvRow = {
  date: string;
  user_id: string;
  name: string;
  target: number;
  actual: number;
};

const REQUIRED_COLUMNS = ["date", "user_id", "name", "target", "actual"];
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseMonthlyDataCsv(csv: string): MonthlyDataCsvRow[] {
  const lines = csv.trim().split("\n");
  if (lines.length < 2) throw new Error("CSVにデータ行がありません");

  const headers = lines[0].split(",").map((h) => h.trim());

  for (const col of REQUIRED_COLUMNS) {
    if (!headers.includes(col)) {
      throw new Error(`必須カラム「${col}」が見つかりません`);
    }
  }

  const rows: MonthlyDataCsvRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line === "") continue;

    const values = line.split(",").map((v) => v.trim());
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? "";
    });

    const lineNum = i + 1;

    if (!UUID_REGEX.test(row.user_id)) {
      throw new Error(`${lineNum}行目: user_id が UUID 形式ではありません`);
    }

    const target = Number(row.target);
    const actual = Number(row.actual);

    if (isNaN(target)) {
      throw new Error(`${lineNum}行目: target が数値ではありません`);
    }
    if (isNaN(actual)) {
      throw new Error(`${lineNum}行目: actual が数値ではありません`);
    }

    rows.push({
      date: row.date,
      user_id: row.user_id,
      name: row.name,
      target,
      actual,
    });
  }

  return rows;
}
