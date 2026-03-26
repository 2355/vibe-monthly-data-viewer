"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = {
  role: string;
};

const navItems = [
  { href: "/performance", label: "個人成果", roles: ["system_admin", "admin", "member"] },
  { href: "/store-performance", label: "店舗成果", roles: ["system_admin", "admin"] },
  { href: "/data-import", label: "データ入稿", roles: ["system_admin", "admin"] },
  { href: "/admin/companies", label: "管理", roles: ["system_admin"] },
];

export function Sidebar({ role }: Props) {
  const pathname = usePathname();

  const visibleItems = navItems.filter((item) => item.roles.includes(role));

  return (
    <aside className="flex w-56 flex-col border-r bg-muted/40 p-4">
      <nav className="flex flex-col gap-1">
        {visibleItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted ${
              pathname.startsWith(item.href)
                ? "bg-muted font-medium"
                : "text-muted-foreground"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
