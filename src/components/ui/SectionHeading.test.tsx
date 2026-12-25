import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SectionHeading } from "@/components/ui/SectionHeading";

describe("SectionHeading", () => {
  it("renders eyebrow, title and optional description", () => {
    render(<SectionHeading eyebrow="01 — Ecosystem" title="The NZVEDAZ Ecosystem" description="Projects and community." />);
    expect(screen.getByText("01 — Ecosystem")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "The NZVEDAZ Ecosystem" })).toBeInTheDocument();
    expect(screen.getByText("Projects and community.")).toBeInTheDocument();
  });
});
