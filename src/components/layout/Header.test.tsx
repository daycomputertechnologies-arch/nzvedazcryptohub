import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Header } from "@/components/layout/Header";

describe("Header", () => {
  it("renders primary navigation and account links", () => {
    render(<Header />);
    for (const [name, href] of [["Ecosystem", "/ecosystem"], ["Education", "/education"], ["Intelligence", "/intelligence"], ["Bubbles", "/bubbles"], ["About", "/about"], ["Team", "/team"], ["Log in", "/login"], ["Register", "/register"]]) {
      expect(screen.getAllByRole("link", { name })[0]).toHaveAttribute("href", href);
    }
  });

  it("opens the mobile menu, closes on Escape, and closes after link click", async () => {
    const user = userEvent.setup();
    render(<Header />);
    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById("mobile-nav")).toBeNull();
    await user.click(toggle);
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById("mobile-nav")).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const drawer = document.getElementById("mobile-nav");
    expect(drawer).not.toBeNull();
    const links = screen.getAllByRole("link", { name: "Ecosystem" });
    await user.click(links[links.length - 1]);
    expect(screen.queryByRole("button", { name: "Close menu" })).toBeNull();
  });
});
