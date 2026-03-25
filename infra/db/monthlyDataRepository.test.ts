import { describe, it, expect, vi } from "vitest";
import { getMonthlyDataByUser } from "./monthlyDataRepository";

function createMockClient(data: unknown[], error: unknown = null) {
  return {
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data, error }),
        }),
      }),
    }),
  } as never;
}

describe("getMonthlyDataByUser", () => {
  it("指定ユーザの月次データを返す", async () => {
    const mockData = [
      {
        id: "1",
        name: "売上",
        target: 5000,
        actual: 4200,
        date: "2026-01-01",
      },
      {
        id: "2",
        name: "客単価",
        target: 100,
        actual: 85,
        date: "2026-01-01",
      },
    ];

    const client = createMockClient(mockData);
    const result = await getMonthlyDataByUser(client, "user-1");

    expect(result).toEqual(mockData);
    expect(client.from).toHaveBeenCalledWith("monthly_data");
  });

  it("データが空の場合は空配列を返す", async () => {
    const client = createMockClient([]);
    const result = await getMonthlyDataByUser(client, "user-1");

    expect(result).toEqual([]);
  });

  it("エラー時は例外を投げる", async () => {
    const client = createMockClient(null, { message: "DB error" });

    await expect(getMonthlyDataByUser(client, "user-1")).rejects.toThrow(
      "DB error"
    );
  });
});
