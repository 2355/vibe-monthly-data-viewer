"use client";

import { LogoutButton } from "./LogoutButton/LogoutButton";

type Props = {
  userName: string;
};

export function Header({ userName }: Props) {
  return (
    <header className="flex h-14 items-center justify-between border-b px-6">
      <span className="text-sm text-muted-foreground">{userName}</span>
      <LogoutButton />
    </header>
  );
}
