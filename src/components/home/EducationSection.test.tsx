import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { EducationSection } from "@/components/home/EducationSection";

it("presents the Learn and Academy paths", () => {
  render(<EducationSection />);
  expect(screen.getByRole("heading", { name: "Learn crypto. Then go deeper." })).toBeInTheDocument();
  expect(screen.getByText("Public · Free")).toBeInTheDocument();
  expect(screen.getByText("Mentees · Enrolled")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Start learning" })).toHaveAttribute("href", "/learn");
  expect(screen.getByRole("link", { name: "Explore the NZVEDAZ Crypto Academy" })).toHaveAttribute("href", "/academy");
});
