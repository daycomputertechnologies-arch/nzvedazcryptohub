import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuthNotice } from "./AuthNotice";

describe("AuthNotice", () => {
  it("renders errors as alerts and other notices as status regions", () => {
    const { rerender } = render(<AuthNotice tone="error">Something failed.</AuthNotice>);
    expect(screen.getByRole("alert")).toHaveTextContent("Something failed.");

    rerender(<AuthNotice tone="success">Saved.</AuthNotice>);
    expect(screen.getByRole("status")).toHaveTextContent("Saved.");
  });

  it("renders nothing for empty content", () => {
    const { container } = render(<AuthNotice>{null}</AuthNotice>);
    expect(container).toBeEmptyDOMElement();
  });
});
