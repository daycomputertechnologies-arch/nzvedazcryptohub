import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_CHAT_MESSAGE_LENGTH } from "@/lib/chat/types";
import { requestAssistantPrompt } from "@/lib/chat/events";
import { ChatWidget } from "./ChatWidget";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ChatWidget", () => {
  it("opens and closes with Escape and returns focus", async () => {
    const user = userEvent.setup();
    render(<ChatWidget />);
    const toggle = screen.getByRole("button", { name: "Open chat assistant" });
    await user.click(toggle);
    expect(screen.getByRole("dialog", { name: "NZVEDAZ chat assistant" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Ask a question" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(toggle).toHaveFocus();
  });

  it("sends a starter question and shows the reply", async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify({ reply: "A blockchain is a shared ledger." }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<ChatWidget />);
    await user.click(screen.getByRole("button", { name: "Open chat assistant" }));
    await user.click(screen.getByRole("button", { name: "What is blockchain?" }));
    expect(await screen.findByText("A blockchain is a shared ledger.")).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/chat");
    expect(JSON.parse(String(init.body))).toEqual({
      messages: [{ role: "user", content: "What is blockchain?" }],
    });
  });

  it("shows the route error message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ error: "The assistant is not configured yet." }), {
            status: 503,
          }),
      ),
    );
    const user = userEvent.setup();
    render(<ChatWidget />);
    await user.click(screen.getByRole("button", { name: "Open chat assistant" }));
    await user.type(screen.getByRole("textbox", { name: "Ask a question" }), "Hello");
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The assistant is not configured yet.",
    );
  });

  it("ignores a reply after the conversation is cleared", async () => {
    let resolveFetch!: (value: Response) => void;
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<ChatWidget />);
    await user.click(screen.getByRole("button", { name: "Open chat assistant" }));
    await user.click(screen.getByRole("button", { name: "What is blockchain?" }));
    await user.click(screen.getByRole("button", { name: "Clear conversation" }));
    expect(screen.getByRole("textbox", { name: "Ask a question" })).toHaveFocus();
    resolveFetch(
      new Response(JSON.stringify({ reply: "Late reply." }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    await waitFor(() => expect(screen.queryByText("Late reply.")).not.toBeInTheDocument());
  });

  it("opens from an assistant prompt event, pre-fills and does not send", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<ChatWidget />);

    act(() => {
      requestAssistantPrompt("Explain general factors for Bitcoin (BTC) price.");
    });

    const dialog = await screen.findByRole("dialog", { name: "NZVEDAZ chat assistant" });
    const input = within(dialog).getByRole("textbox", { name: "Ask a question" });
    expect(input).toHaveValue("Explain general factors for Bitcoin (BTC) price.");
    await waitFor(() => expect(input).toHaveFocus());
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("caps an incoming prompt at the chat message limit and ignores blank prompts", async () => {
    render(<ChatWidget />);
    act(() => requestAssistantPrompt("   "));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    act(() => requestAssistantPrompt("x".repeat(MAX_CHAT_MESSAGE_LENGTH + 50)));
    const input = await screen.findByRole("textbox", { name: "Ask a question" });
    expect(input).toHaveValue("x".repeat(MAX_CHAT_MESSAGE_LENGTH));
  });

  it("pre-fills and focuses when the chat panel is already open", async () => {
    const user = userEvent.setup();
    render(<ChatWidget />);
    await user.click(screen.getByRole("button", { name: "Open chat assistant" }));
    act(() => requestAssistantPrompt("Explain general factors for Ethereum (ETH)."));
    const input = screen.getByRole("textbox", { name: "Ask a question" });
    expect(input).toHaveValue("Explain general factors for Ethereum (ETH).");
    expect(input).toHaveFocus();
  });
});
