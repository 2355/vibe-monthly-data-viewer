import { describe, it, expect, vi } from "vitest";
import {
  getDepartmentsByCompany,
  createDepartment,
  deleteDepartment,
} from "./departmentRepository";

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

describe("createDepartment", () => {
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

  it("department を作成して返す", async () => {
    const mockData = { id: "dept-new", name: "名古屋店" };
    const client = createInsertMockClient(mockData);
    const result = await createDepartment(client, "company-1", "名古屋店");

    expect(result).toEqual(mockData);
  });

  it("エラー時は例外を投げる", async () => {
    const client = createInsertMockClient(null, { message: "insert error" });

    await expect(
      createDepartment(client, "company-1", "名古屋店")
    ).rejects.toThrow("insert error");
  });
});

describe("deleteDepartment", () => {
  function createDeleteMockClient(error: unknown = null) {
    return {
      from: vi.fn().mockReturnValue({
        delete: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ error }),
        }),
      }),
    } as never;
  }

  it("department を削除する", async () => {
    const client = createDeleteMockClient();
    await deleteDepartment(client, "dept-1");

    expect(client.from).toHaveBeenCalledWith("departments");
  });

  it("エラー時は例外を投げる", async () => {
    const client = createDeleteMockClient({ message: "delete error" });

    await expect(deleteDepartment(client, "dept-1")).rejects.toThrow(
      "delete error"
    );
  });
});
