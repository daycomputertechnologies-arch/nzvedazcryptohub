import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AccessBadge } from "@/components/education/AccessBadge";

describe("AccessBadge", () => {
  it("renders Mentees only for mentee access", () => {
    render(<AccessBadge access="mentee" />);
    expect(screen.getByText("Mentees only")).toBeInTheDocument();
  });

  it("renders Free for public access", () => {
    render(<AccessBadge access="public" />);
    expect(screen.getByText("Free")).toBeInTheDocument();
  });
});
