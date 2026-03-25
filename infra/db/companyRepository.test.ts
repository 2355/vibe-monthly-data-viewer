import { describe, it, expect, vi } from "vitest";
import { getAllCompanies } from "./companyRepository";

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
