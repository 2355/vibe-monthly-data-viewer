import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MetricBarChart } from "./MetricBarChart";

globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe("MetricBarChart", () => {
  it("タイトルを表示する", () => {
    render(<MetricBarChart title="売上" data={[]} />);
    expect(screen.getByText("売上")).toBeInTheDocument();
  });
});
