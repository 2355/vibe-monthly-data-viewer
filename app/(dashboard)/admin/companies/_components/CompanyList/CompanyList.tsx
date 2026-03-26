import Link from "next/link";

type Company = {
  id: string;
  name: string;
};

type Props = {
  companies: Company[];
};

export function CompanyList({ companies }: Props) {
  if (companies.length === 0) {
    return <p className="text-muted-foreground">テナントがありません</p>;
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b text-left">
          <th className="pb-2 font-medium">企業名</th>
        </tr>
      </thead>
      <tbody>
        {companies.map((company) => (
          <tr key={company.id} className="border-b">
            <td className="py-2">
              <Link
                href={`/admin/companies/${company.id}`}
                className="text-blue-600 underline hover:text-blue-800"
              >
                {company.name}
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
