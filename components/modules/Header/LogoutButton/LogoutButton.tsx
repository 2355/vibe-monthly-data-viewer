"use client";

import { Button } from "@/components/ui/button";
import { logout } from "./LogoutButton.actions";

export function LogoutButton() {
  return (
    <form action={logout}>
      <Button variant="outline" size="sm" type="submit">
        ログアウト
      </Button>
    </form>
  );
}
