"use client";

import {
  MetricBarChart,
  type ChartDataPoint,
} from "@/components/modules/MetricBarChart/MetricBarChart";

type DepartmentData = {
  id: string;
  name: string;
  data: { name: string; target: number; actual: number; date: string }[];
};

type Props = {
  departments: DepartmentData[];
};

function groupByMetric(
  data: { name: string; target: number; actual: number; date: string }[]
): Record<string, ChartDataPoint[]> {
  const grouped: Record<string, ChartDataPoint[]> = {};

  for (const row of data) {
    const month = row.date.slice(0, 7);
    if (!grouped[row.name]) grouped[row.name] = [];
    grouped[row.name].push({
      month,
      target: row.target,
      actual: row.actual,
    });
  }

  return grouped;
}

export function StoreDashboard({ departments }: Props) {
  if (departments.length === 0) {
    return <p className="text-muted-foreground">データがありません</p>;
  }

  return (
    <div className="flex flex-col gap-8">
      {departments.map((dept) => {
        const grouped = groupByMetric(dept.data);
        return (
          <section key={dept.id}>
            <h2 className="mb-4 text-xl font-semibold">{dept.name}</h2>
            {Object.keys(grouped).length === 0 ? (
              <p className="text-muted-foreground">データがありません</p>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {Object.entries(grouped).map(([metric, chartData]) => (
                  <MetricBarChart
                    key={metric}
                    title={metric}
                    data={chartData}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
