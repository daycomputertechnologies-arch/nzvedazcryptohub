import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { EducationSection } from "@/components/home/EducationSection";

it("presents the Learn and Academy paths", () => {
  render(<EducationSection />);
  expect(screen.getByRole("heading", { name: "Learn the Technology. Master the Market." })).toBeInTheDocument();
  expect(screen.getByText("Free · Public")).toBeInTheDocument();
  expect(screen.getByText("Members · Enrolled")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Start Learning" })).toHaveAttribute("href", "/learn");
  expect(screen.getByRole("link", { name: "Explore the Academy" })).toHaveAttribute("href", "/academy");
});
