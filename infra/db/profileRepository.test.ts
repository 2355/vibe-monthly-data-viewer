import { describe, it, expect, vi } from "vitest";
import { getProfile } from "./profileRepository";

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
