import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LessonGate } from "./LessonGate";

describe("LessonGate", () => {
  it("explains the verified Mentee requirement for guests without promising General access", () => {
    render(<LessonGate variant="guest" courseTitle="Bitcoin Fundamentals" />);
    expect(screen.getByRole("heading", { name: "Mentees only" })).toBeInTheDocument();
    expect(screen.queryByText(/Free members only/i)).toBeNull();
    expect(
      screen.getByText(/Mentees-only lessons require a verified Mentee account/),
    ).toBeInTheDocument();
    expect(screen.getByText(/A General account does not unlock Mentees-only lessons/)).toBeInTheDocument();
    expect(screen.getByText(/in Bitcoin Fundamentals/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mentee log in" }).getAttribute("href")).toContain(
      "group=mentee",
    );
    expect(screen.getByRole("link", { name: "Register as mentee" }).getAttribute("href")).toContain(
      "group=mentee",
    );
  });

  it("acknowledges a verified General session without calling it deficient or deleted", () => {
    render(<LessonGate variant="general" courseTitle="Bitcoin Fundamentals" />);
    expect(screen.getByText(/Your verified General account stays active/)).toBeInTheDocument();
    expect(screen.getByText(/General access is separate/)).toBeInTheDocument();
    expect(screen.queryByText(/deficient|deleted|removed/i)).toBeNull();
    expect(screen.getByRole("link", { name: "Mentee log in" }).getAttribute("href")).toBe(
      "/login?group=mentee",
    );
    expect(screen.getByRole("link", { name: "Register as mentee" }).getAttribute("href")).toBe(
      "/register?group=mentee",
    );
  });

  it("explains temporary unavailability and links back to Education", () => {
    render(<LessonGate variant="unavailable" />);
    expect(screen.getByRole("heading", { name: "Accounts unavailable" })).toBeInTheDocument();
    expect(screen.getByText(/temporarily unavailable/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Education" })).toHaveAttribute(
      "href",
      "/education",
    );
    expect(screen.queryByRole("link", { name: "Mentee log in" })).toBeNull();
  });

  it("includes the course title only when supplied and escapes it as text", () => {
    const { rerender } = render(<LessonGate variant="guest" />);
    expect(screen.queryByText(/This lesson|unlock this lesson in/)).not.toBeInTheDocument();
    rerender(<LessonGate variant="guest" courseTitle="<script>alert(1)</script>" />);
    expect(screen.getByText(/in <script>alert\(1\)<\/script>/)).toBeInTheDocument();
    expect(document.querySelector("script")).toBeNull();
  });
});
