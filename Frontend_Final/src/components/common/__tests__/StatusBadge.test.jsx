import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import StatusBadge from "../StatusBadge";

describe("StatusBadge", () => {
  it("shows the status text", () => {
    render(<StatusBadge status="Present" />);
    expect(screen.getByText("Present")).toBeInTheDocument();
  });

  it("uses green for Present and amber for On Leave", () => {
    const { rerender } = render(<StatusBadge status="Present" />);
    expect(screen.getByText("Present").className).toMatch(/green/);
    rerender(<StatusBadge status="On Leave" />);
    expect(screen.getByText("On Leave").className).toMatch(/amber/);
  });

  it("falls back to a neutral style for unknown statuses", () => {
    render(<StatusBadge status="Something else" />);
    expect(screen.getByText("Something else").className).toMatch(/gray/);
  });
});
