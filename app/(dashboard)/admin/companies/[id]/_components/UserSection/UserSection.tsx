"use client";

import { useActionState } from "react";
import { createUserAction } from "./UserSection.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type User = {
  id: string;
  name: string;
  role: string;
  department_name: string | null;
};

type Department = {
  id: string;
  name: string;
};

type Props = {
  companyId: string;
  users: User[];
  departments: Department[];
};

export function UserSection({ companyId, users, departments }: Props) {
  const [state, formAction, isPending] = useActionState(createUserAction, {
    error: "",
    success: false,
  });

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">ユーザ管理</h2>

      <form action={formAction} className="mb-6 flex flex-col gap-3 max-w-md">
        <input type="hidden" name="companyId" value={companyId} />
        <div className="flex flex-col gap-1">
          <Label htmlFor="email">メールアドレス</Label>
          <Input id="email" name="email" type="email" required />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="userName">名前</Label>
          <Input id="userName" name="name" required />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="password">パスワード</Label>
          <Input id="password" name="password" type="password" required autoComplete="new-password" />
        </div>
        <div className="flex gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="role">ロール</Label>
            <select
              id="role"
              name="role"
              className="rounded-md border px-3 py-1.5 text-sm"
            >
              <option value="member">member</option>
              <option value="admin">admin</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="departmentId">部署</Label>
            <select
              id="departmentId"
              name="departmentId"
              className="rounded-md border px-3 py-1.5 text-sm"
            >
              <option value="">未設定</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <Button type="submit" disabled={isPending} className="self-start">
          {isPending ? "作成中..." : "ユーザ作成"}
        </Button>
        {state.error !== "" && (
          <p className="text-sm text-destructive">{state.error}</p>
        )}
        {state.success && (
          <p className="text-sm text-green-700">ユーザを作成しました</p>
        )}
      </form>

      {users.length === 0 ? (
        <p className="text-muted-foreground">ユーザがいません</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="pb-2 font-medium">名前</th>
              <th className="pb-2 font-medium">ロール</th>
              <th className="pb-2 font-medium">部署</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b">
                <td className="py-2">{u.name}</td>
                <td className="py-2">{u.role}</td>
                <td className="py-2">{u.department_name ?? "未設定"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
