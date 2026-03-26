"use client";

import { useActionState } from "react";
import { createCompanyAction } from "./CreateCompanyForm.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CreateCompanyForm() {
  const [state, formAction, isPending] = useActionState(createCompanyAction, {
    error: "",
  });

  return (
    <form action={formAction} className="flex gap-2">
      <Input name="name" placeholder="企業名" required className="max-w-xs" />
      <Button type="submit" disabled={isPending}>
        {isPending ? "作成中..." : "作成"}
      </Button>
      {state.error !== "" && (
        <p className="self-center text-sm text-destructive">{state.error}</p>
      )}
    </form>
  );
}
