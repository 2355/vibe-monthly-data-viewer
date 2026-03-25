"use client";

import { useRouter, useSearchParams } from "next/navigation";

type Company = {
  id: string;
  name: string;
};

type Props = {
  companies: Company[];
  selectedCompanyId: string;
};

export function CompanySelector({ companies, selectedCompanyId }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("company", e.target.value);
    router.push(`/store-performance?${params.toString()}`);
  }

  return (
    <select
      value={selectedCompanyId}
      onChange={handleChange}
      className="rounded-md border px-3 py-1.5 text-sm"
    >
      {companies.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
