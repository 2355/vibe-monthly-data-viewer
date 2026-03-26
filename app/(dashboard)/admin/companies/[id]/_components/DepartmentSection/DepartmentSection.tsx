"use client";

import { useActionState } from "react";
import {
  createDepartmentAction,
  deleteDepartmentAction,
} from "./DepartmentSection.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Department = {
  id: string;
  name: string;
};

type Props = {
  companyId: string;
  departments: Department[];
};

export function DepartmentSection({ companyId, departments }: Props) {
  const [state, formAction, isPending] = useActionState(
    createDepartmentAction,
    { error: "" }
  );

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">部署管理</h2>
      <form action={formAction} className="mb-4 flex gap-2">
        <input type="hidden" name="companyId" value={companyId} />
        <Input
          name="name"
          placeholder="部署名"
          required
          className="max-w-xs"
        />
        <Button type="submit" disabled={isPending}>
          {isPending ? "追加中..." : "追加"}
        </Button>
        {state.error !== "" && (
          <p className="self-center text-sm text-destructive">{state.error}</p>
        )}
      </form>
      {departments.length === 0 ? (
        <p className="text-muted-foreground">部署がありません</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="pb-2 font-medium">部署名</th>
              <th className="pb-2 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {departments.map((dept) => (
              <tr key={dept.id} className="border-b">
                <td className="py-2">{dept.name}</td>
                <td className="py-2">
                  <form action={deleteDepartmentAction}>
                    <input
                      type="hidden"
                      name="departmentId"
                      value={dept.id}
                    />
                    <input
                      type="hidden"
                      name="companyId"
                      value={companyId}
                    />
                    <Button variant="destructive" size="sm" type="submit">
                      削除
                    </Button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
