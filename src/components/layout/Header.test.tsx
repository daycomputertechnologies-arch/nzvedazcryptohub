import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Header, type HeaderAccount } from "@/components/layout/Header";

const general: HeaderAccount = { group: "general", fullName: "Ada Lovelace" };
const mentee: HeaderAccount = { group: "mentee", fullName: "Mentee Person" };

describe("Header", () => {
  it("keeps guest Log in and Register links and primary navigation", () => {
    render(<Header />);
    for (const [name, href] of [
      ["Ecosystem", "/ecosystem"],
      ["Education", "/education"],
      ["Intelligence", "/intelligence"],
      ["Promotions", "/promotions"],
      ["Bubbles", "/bubbles"],
      ["About", "/about"],
      ["Team", "/team"],
      ["Log in", "/login"],
      ["Register", "/register"],
    ]) {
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
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(document.getElementById("mobile-nav")).not.toBeNull();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const drawer = document.getElementById("mobile-nav");
    expect(drawer).not.toBeNull();
    const links = screen.getAllByRole("link", { name: "Ecosystem" });
    await user.click(links[links.length - 1]);
    expect(screen.queryByRole("button", { name: "Close menu" })).toBeNull();
  });

  it("shows Dashboard, Account, friendly name, General badge and Log out for a signed-in General account", () => {
    render(
      <Header
        accounts={[general]}
        activeGroup="general"
        logoutAction={vi.fn(async () => undefined)}
      />,
    );
    expect(screen.getAllByRole("link", { name: "Dashboard" })[0]).toHaveAttribute(
      "href",
      "/dashboard",
    );
    expect(screen.getAllByRole("link", { name: "Account" })[0]).toHaveAttribute("href", "/account");
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
    expect(screen.getByText("General")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Log in" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Register" })).toBeNull();
  });

  it("shows a Mentee badge and name for a verified Mentee", () => {
    render(<Header accounts={[mentee]} activeGroup="mentee" />);
    expect(screen.getByText("Mentee Person")).toBeInTheDocument();
    expect(screen.getByText("Mentee")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/dashboard");
    expect(screen.getByRole("link", { name: "Account" })).toHaveAttribute("href", "/account");
  });

  it("keeps Mentee active and indicates General is also signed in without merging data", () => {
    render(<Header accounts={[general, mentee]} activeGroup="mentee" />);
    expect(screen.getByText("Mentee Person")).toBeInTheDocument();
    expect(screen.getByText("Mentee")).toBeInTheDocument();
    expect(screen.getByText("General also signed in")).toBeInTheDocument();
  });

  it("includes the same signed-in links, badge and logout in mobile navigation", async () => {
    const user = userEvent.setup();
    const logoutAction = vi.fn(async () => undefined);
    render(
      <Header
        accounts={[general, mentee]}
        activeGroup="mentee"
        logoutAction={logoutAction}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const drawer = document.getElementById("mobile-nav");
    expect(drawer).not.toBeNull();
    expect(screen.getAllByRole("link", { name: "Dashboard" })).toHaveLength(2);
    expect(screen.getAllByRole("link", { name: "Account" })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Log out" })).toHaveLength(2);
    expect(screen.getAllByText("Mentee Person")).toHaveLength(2);
    expect(screen.getAllByText("General also signed in")).toHaveLength(2);
    const links = screen.getAllByRole("link", { name: "Dashboard" });
    await user.click(links[1]);
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("wires Log out to the provided action", async () => {
    const user = userEvent.setup();
    const logoutAction = vi.fn(async () => undefined);
    render(<Header accounts={[general]} activeGroup="general" logoutAction={logoutAction} />);
    await user.click(screen.getByRole("button", { name: "Log out" }));
    await waitFor(() => expect(logoutAction).toHaveBeenCalledTimes(1));
  });

  it("keeps focus-visible classes, aria-expanded and #mobile-nav behavior", () => {
    render(<Header />);
    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle).toHaveAttribute("aria-controls", "mobile-nav");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle.className).toContain("focus-visible:ring-2");
  });
});
