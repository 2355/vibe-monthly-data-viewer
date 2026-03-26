import { describe, it, expect, vi } from "vitest";
import {
  getProfile,
  getProfilesByCompany,
  createProfile,
} from "./profileRepository";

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

describe("getProfile", () => {
  it("指定ユーザのプロフィールを返す", async () => {
    const mockProfile = {
      id: "user-1",
      name: "田中太郎",
      company_id: "company-1",
      department_id: "dept-1",
    };

    const client = createMockClient(mockProfile);
    const result = await getProfile(client, "user-1");

    expect(result).toEqual(mockProfile);
    expect(client.from).toHaveBeenCalledWith("profiles");
  });

  it("プロフィールが見つからない場合は例外を投げる", async () => {
    const client = createMockClient(null, { message: "not found" });

    await expect(getProfile(client, "user-1")).rejects.toThrow("not found");
  });
});

describe("getProfilesByCompany", () => {
  function createListMockClient(data: unknown[], error: unknown = null) {
    return {
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ data, error }),
        }),
      }),
    } as never;
  }

  it("company 内の全プロフィールを返す", async () => {
    const mockData = [
      { id: "user-1", name: "田中太郎" },
      { id: "user-2", name: "鈴木花子" },
    ];

    const client = createListMockClient(mockData);
    const result = await getProfilesByCompany(client, "company-1");

    expect(result).toEqual(mockData);
    expect(client.from).toHaveBeenCalledWith("profiles");
  });

  it("エラー時は例外を投げる", async () => {
    const client = createListMockClient([], { message: "DB error" });

    await expect(getProfilesByCompany(client, "company-1")).rejects.toThrow(
      "DB error"
    );
  });
});

describe("createProfile", () => {
  function createInsertMockClient(error: unknown = null) {
    return {
      from: vi.fn().mockReturnValue({
        insert: vi.fn().mockResolvedValue({ error }),
      }),
    } as never;
  }

  it("profile を作成する", async () => {
    const client = createInsertMockClient();
    await createProfile(client, {
      id: "user-1",
      companyId: "company-1",
      departmentId: "dept-1",
      name: "新規ユーザ",
    });

    expect(client.from).toHaveBeenCalledWith("profiles");
  });

  it("エラー時は例外を投げる", async () => {
    const client = createInsertMockClient({ message: "insert error" });

    await expect(
      createProfile(client, {
        id: "user-1",
        companyId: "company-1",
        departmentId: "dept-1",
        name: "新規ユーザ",
      })
    ).rejects.toThrow("insert error");
  });
});
