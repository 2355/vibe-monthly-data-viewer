import { describe, it, expect } from "vitest";
import { parseMonthlyDataCsv } from "./parseMonthlyDataCsv";

describe("parseMonthlyDataCsv", () => {
  it("正常な CSV をパースする", () => {
    const csv = `date,user_id,name,target,actual
2026-01-01,aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa,売上,5000,4200
2026-01-01,aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa,客単価,100,85`;

    const result = parseMonthlyDataCsv(csv);

    expect(result).toEqual([
      {
        date: "2026-01-01",
        user_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
        name: "売上",
        target: 5000,
        actual: 4200,
      },
      {
        date: "2026-01-01",
        user_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
        name: "客単価",
        target: 100,
        actual: 85,
      },
    ]);
  });

  it("空行を無視する", () => {
    const csv = `date,user_id,name,target,actual
2026-01-01,aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa,売上,5000,4200

`;

    const result = parseMonthlyDataCsv(csv);
    expect(result).toHaveLength(1);
  });

  it("必須カラムが不足している場合はエラー", () => {
    const csv = `date,user_id,name
2026-01-01,aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa,売上`;

    expect(() => parseMonthlyDataCsv(csv)).toThrow("target");
  });

  it("target が数値でない場合はエラー", () => {
    const csv = `date,user_id,name,target,actual
2026-01-01,aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa,売上,abc,4200`;

    expect(() => parseMonthlyDataCsv(csv)).toThrow("2行目");
  });

  it("user_id が UUID 形式でない場合はエラー", () => {
    const csv = `date,user_id,name,target,actual
2026-01-01,invalid-id,売上,5000,4200`;

    expect(() => parseMonthlyDataCsv(csv)).toThrow("2行目");
  });
});
