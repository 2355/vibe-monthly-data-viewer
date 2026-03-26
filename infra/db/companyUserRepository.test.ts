import { describe, it, expect, vi } from "vitest";
import { getCompanyUser, createCompanyUser } from "./companyUserRepository";

function createMockClient(data: unknown, error: unknown = null) {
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

describe("getCompanyUser", () => {
  it("ユーザの company_id と role を返す", async () => {
    const mockData = {
      company_id: "company-1",
      role: "admin",
    };

    const client = createMockClient(mockData);
    const result = await getCompanyUser(client, "user-1");

    expect(result).toEqual(mockData);
    expect(client.from).toHaveBeenCalledWith("company_users");
  });

  it("エラー時は例外を投げる", async () => {
    const client = createMockClient(null, { message: "not found" });

    await expect(getCompanyUser(client, "user-1")).rejects.toThrow("not found");
  });
});

describe("createCompanyUser", () => {
  function createInsertMockClient(error: unknown = null) {
    return {
      from: vi.fn().mockReturnValue({
        insert: vi.fn().mockResolvedValue({ error }),
      }),
    } as never;
  }

  it("company_user を作成する", async () => {
    const client = createInsertMockClient();
    await createCompanyUser(client, {
      userId: "user-1",
      companyId: "company-1",
      role: "member",
    });

    expect(client.from).toHaveBeenCalledWith("company_users");
  });

  it("エラー時は例外を投げる", async () => {
    const client = createInsertMockClient({ message: "insert error" });

    await expect(
      createCompanyUser(client, {
        userId: "user-1",
        companyId: "company-1",
        role: "member",
      })
    ).rejects.toThrow("insert error");
  });
});
