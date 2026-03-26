import { describe, it, expect, vi } from "vitest";
import {
  getAllCompanies,
  createCompany,
  getCompanyByName,
} from "./companyRepository";

function createMockClient(data: unknown[], error: unknown = null) {
  return {
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockResolvedValue({ data, error }),
    }),
  } as never;
}

describe("getAllCompanies", () => {
  it("全 company を返す", async () => {
    const mockData = [
      { id: "company-1", name: "デモ株式会社" },
      { id: "company-2", name: "テスト社" },
    ];

    const client = createMockClient(mockData);
    const result = await getAllCompanies(client);

    expect(result).toEqual(mockData);
    expect(client.from).toHaveBeenCalledWith("companies");
  });

  it("エラー時は例外を投げる", async () => {
    const client = createMockClient([], { message: "DB error" });

    await expect(getAllCompanies(client)).rejects.toThrow("DB error");
  });
});

describe("createCompany", () => {
  function createInsertMockClient(data: unknown, error: unknown = null) {
    return {
      from: vi.fn().mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data, error }),
          }),
        }),
      }),
    } as never;
  }

  it("company を作成して返す", async () => {
    const mockData = { id: "new-company", name: "テスト社" };
    const client = createInsertMockClient(mockData);
    const result = await createCompany(client, "テスト社");

    expect(result).toEqual(mockData);
    expect(client.from).toHaveBeenCalledWith("companies");
  });

  it("エラー時は例外を投げる", async () => {
    const client = createInsertMockClient(null, { message: "insert error" });

    await expect(createCompany(client, "テスト社")).rejects.toThrow(
      "insert error"
    );
  });
});

describe("getCompanyByName", () => {
  function createSelectMockClient(data: unknown, error: unknown = null) {
    return {
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data, error }),
          }),
        }),
      }),
    } as never;
  }

  it("名前で company を返す", async () => {
    const mockData = { id: "company-1", name: "デモ株式会社" };
    const client = createSelectMockClient(mockData);
    const result = await getCompanyByName(client, "デモ株式会社");

    expect(result).toEqual(mockData);
  });

  it("エラー時は例外を投げる", async () => {
    const client = createSelectMockClient(null, { message: "not found" });

    await expect(getCompanyByName(client, "存在しない会社")).rejects.toThrow(
      "not found"
    );
  });
});
