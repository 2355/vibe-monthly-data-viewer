import { describe, it, expect, vi } from "vitest";
import { getDepartmentsByCompany } from "./departmentRepository";

function createMockClient(data: unknown[], error: unknown = null) {
  return {
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data, error }),
      }),
    }),
  } as never;
}

describe("getDepartmentsByCompany", () => {
  it("company の departments を返す", async () => {
    const mockData = [
      { id: "dept-1", name: "東京店" },
      { id: "dept-2", name: "大阪店" },
    ];

    const client = createMockClient(mockData);
    const result = await getDepartmentsByCompany(client, "company-1");

    expect(result).toEqual(mockData);
    expect(client.from).toHaveBeenCalledWith("departments");
  });

  it("エラー時は例外を投げる", async () => {
    const client = createMockClient([], { message: "DB error" });

    await expect(getDepartmentsByCompany(client, "company-1")).rejects.toThrow(
      "DB error"
    );
  });
});
