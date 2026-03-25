"use client";

import {
  MetricBarChart,
  type ChartDataPoint,
} from "@/components/modules/MetricBarChart/MetricBarChart";

type MonthlyDataRow = {
  name: string;
  target: number;
  actual: number;
  date: string;
};

type Props = {
  data: MonthlyDataRow[];
};

function groupByMetric(
  data: MonthlyDataRow[]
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

export function PerformanceDashboard({ data }: Props) {
  const grouped = groupByMetric(data);

  if (Object.keys(grouped).length === 0) {
    return <p className="text-muted-foreground">データがありません</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {Object.entries(grouped).map(([metric, chartData]) => (
        <MetricBarChart key={metric} title={metric} data={chartData} />
      ))}
    </div>
  );
}
