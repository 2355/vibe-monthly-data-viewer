import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PerformanceDashboard } from "./PerformanceDashboard";

// Recharts が ResizeObserver を使うため mock
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe("PerformanceDashboard", () => {
  it("データがない場合は「データがありません」と表示する", () => {
    render(<PerformanceDashboard data={[]} />);
    expect(screen.getByText("データがありません")).toBeInTheDocument();
  });

  it("メトリクスごとにチャートを表示する", () => {
    const data = [
      { name: "売上", target: 5000, actual: 4200, date: "2026-01-01" },
      { name: "客単価", target: 100, actual: 85, date: "2026-01-01" },
    ];

    render(<PerformanceDashboard data={data} />);
    expect(screen.getByText("売上")).toBeInTheDocument();
    expect(screen.getByText("客単価")).toBeInTheDocument();
  });

  it("同じメトリクスの複数月データを1つのチャートにまとめる", () => {
    const data = [
      { name: "売上", target: 5000, actual: 4200, date: "2026-01-01" },
      { name: "売上", target: 5500, actual: 5100, date: "2026-02-01" },
      { name: "売上", target: 6000, actual: 5800, date: "2026-03-01" },
    ];

    render(<PerformanceDashboard data={data} />);
    // 「売上」というチャートは1つだけ
    const headings = screen.getAllByText("売上");
    expect(headings).toHaveLength(1);
  });
});
