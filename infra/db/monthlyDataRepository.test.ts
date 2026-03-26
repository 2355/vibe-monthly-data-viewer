import { describe, it, expect, vi } from "vitest";
import {
  getMonthlyDataByUser,
  getMonthlyDataByDepartment,
  upsertMonthlyData,
} from "./monthlyDataRepository";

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

describe("getMonthlyDataByDepartment", () => {
  function createRpcMockClient(data: unknown[], error: unknown = null) {
    return {
      rpc: vi.fn().mockResolvedValue({ data, error }),
    } as never;
  }

  it("department の合算データを返す", async () => {
    const mockData = [
      { name: "売上", target: 9000, actual: 7700, date: "2026-01-01" },
      { name: "客単価", target: 180, actual: 155, date: "2026-01-01" },
    ];

    const client = createRpcMockClient(mockData);
    const result = await getMonthlyDataByDepartment(client, "dept-1");

    expect(result).toEqual(mockData);
    expect(client.rpc).toHaveBeenCalledWith("get_monthly_data_by_department", {
      dept_id: "dept-1",
    });
  });

  it("エラー時は例外を投げる", async () => {
    const client = createRpcMockClient([], { message: "DB error" });

    await expect(
      getMonthlyDataByDepartment(client, "dept-1")
    ).rejects.toThrow("DB error");
  });
});

describe("upsertMonthlyData", () => {
  function createUpsertMockClient(error: unknown = null) {
    return {
      from: vi.fn().mockReturnValue({
        upsert: vi.fn().mockResolvedValue({ error }),
      }),
    } as never;
  }

  it("データを UPSERT する", async () => {
    const client = createUpsertMockClient();
    const rows = [
      {
        company_id: "company-1",
        user_id: "user-1",
        name: "売上",
        target: 5000,
        actual: 4200,
        date: "2026-01-01",
      },
    ];

    await upsertMonthlyData(client, rows);
    expect(client.from).toHaveBeenCalledWith("monthly_data");
  });

  it("エラー時は例外を投げる", async () => {
    const client = createUpsertMockClient({ message: "upsert error" });

    await expect(upsertMonthlyData(client, [])).rejects.toThrow(
      "upsert error"
    );
  });
});
