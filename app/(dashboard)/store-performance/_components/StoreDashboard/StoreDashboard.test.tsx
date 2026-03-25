import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StoreDashboard } from "./StoreDashboard";

globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe("StoreDashboard", () => {
  it("departments がない場合は「データがありません」と表示する", () => {
    render(<StoreDashboard departments={[]} />);
    expect(screen.getByText("データがありません")).toBeInTheDocument();
  });

  it("department ごとにセクションを表示する", () => {
    const departments = [
      {
        id: "dept-1",
        name: "東京店",
        data: [
          { name: "売上", target: 9000, actual: 7700, date: "2026-01-01" },
        ],
      },
      {
        id: "dept-2",
        name: "大阪店",
        data: [
          { name: "売上", target: 8000, actual: 6500, date: "2026-01-01" },
        ],
      },
    ];

    render(<StoreDashboard departments={departments} />);
    expect(screen.getByText("東京店")).toBeInTheDocument();
    expect(screen.getByText("大阪店")).toBeInTheDocument();
  });
});
