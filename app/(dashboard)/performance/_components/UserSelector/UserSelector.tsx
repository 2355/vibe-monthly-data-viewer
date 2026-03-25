"use client";

import { useRouter, useSearchParams } from "next/navigation";

type User = {
  id: string;
  name: string;
};

type Company = {
  id: string;
  name: string;
};

type Props = {
  users: User[];
  selectedUserId: string;
  companies?: Company[];
  selectedCompanyId?: string;
};

export function UserSelector({
  users,
  selectedUserId,
  companies,
  selectedCompanyId,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleCompanyChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("company", e.target.value);
    params.delete("user");
    router.push(`/performance?${params.toString()}`);
  }

  function handleUserChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("user", e.target.value);
    router.push(`/performance?${params.toString()}`);
  }

  return (
    <div className="flex gap-2">
      {companies && selectedCompanyId && (
        <select
          value={selectedCompanyId}
          onChange={handleCompanyChange}
          className="rounded-md border px-3 py-1.5 text-sm"
        >
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      )}
      <select
        value={selectedUserId}
        onChange={handleUserChange}
        className="rounded-md border px-3 py-1.5 text-sm"
      >
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name}
          </option>
        ))}
      </select>
    </div>
  );
}
