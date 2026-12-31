"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import {
  ASSISTANT_PROMPT_EVENT,
  type AssistantPromptDetail,
} from "@/lib/chat/events";
import {
  CHAT_ERROR_MESSAGE,
  MAX_CHAT_MESSAGES,
  MAX_CHAT_MESSAGE_LENGTH,
  type ChatMessage,
} from "@/lib/chat/types";

const STARTER_QUESTIONS = [
  "What is blockchain?",
  "Explain the NZVEDAZ ecosystem",
  "Where should I start learning?",
  "How do I contact the team?",
];

const iconButtonClasses =
  "inline-flex h-11 w-11 items-center justify-center rounded-full text-text-secondary transition hover:bg-surface hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal";

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestIdRef = useRef(0);
  const focusInputAfterClearRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;

    inputRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        toggleRef.current?.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && focusInputAfterClearRef.current && !isLoading) {
      focusInputAfterClearRef.current = false;
      inputRef.current?.focus();
    }
  }, [isOpen, isLoading]);

  useEffect(() => {
    function onAssistantPrompt(event: Event) {
      const detail = (event as CustomEvent<AssistantPromptDetail>).detail;
      const prompt = typeof detail?.prompt === "string" ? detail.prompt.trim() : "";
      if (!prompt) return;

      setIsOpen(true);
      setInput(prompt.slice(0, MAX_CHAT_MESSAGE_LENGTH));
      if (isOpen) inputRef.current?.focus();
    }

    window.addEventListener(ASSISTANT_PROMPT_EVENT, onAssistantPrompt);
    return () => window.removeEventListener(ASSISTANT_PROMPT_EVENT, onAssistantPrompt);
  }, [isOpen]);

  async function sendMessage(content: string) {
    const question = content.trim();
    if (!question || isLoading) return;

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: question }];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages.slice(-MAX_CHAT_MESSAGES) }),
      });
      const data = (await response.json().catch(() => null)) as {
        reply?: string;
        error?: string;
      } | null;

      if (requestId !== requestIdRef.current) return;

      if (!response.ok || !data?.reply) {
        setError(data?.error || CHAT_ERROR_MESSAGE);
        return;
      }

      setMessages([...nextMessages, { role: "assistant", content: data.reply }]);
    } catch {
      if (requestId === requestIdRef.current) {
        setError(CHAT_ERROR_MESSAGE);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function clearConversation() {
    requestIdRef.current += 1;
    setMessages([]);
    setError(null);

    if (isLoading) {
      focusInputAfterClearRef.current = true;
      setIsLoading(false);
    } else {
      inputRef.current?.focus();
    }
  }

  function closeChat() {
    setIsOpen(false);
    toggleRef.current?.focus();
  }

  return (
    <div className="chat-widget-root fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {isOpen && (
        <section
          role="dialog"
          aria-label="NZVEDAZ chat assistant"
          className="chat-widget-panel flex max-h-[min(560px,calc(100vh-6rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-bg-elevated shadow-2xl"
        >
          <header className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-text">NZVEDAZ Assistant</h2>
              <p className="mt-0.5 text-xs text-text-muted">
                Educational only. Not financial advice.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  aria-label="Clear conversation"
                  onClick={clearConversation}
                  className="inline-flex min-h-11 items-center rounded-full px-3 text-xs font-medium text-text-secondary transition hover:bg-surface hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                aria-label="Close chat panel"
                onClick={closeChat}
                className={iconButtonClasses}
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <p className="text-sm leading-relaxed text-text-secondary">
              Hi! Ask me about crypto basics, the NZVEDAZ ecosystem or where to find something on
              the site.
            </p>

            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {STARTER_QUESTIONS.map((question) => (
                  <button
                    key={question}
                    type="button"
                    disabled={isLoading}
                    onClick={() => void sendMessage(question)}
                    className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-3 text-left text-xs font-medium text-text-secondary transition hover:border-brand-blue hover:text-text disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            {messages.length > 0 && (
              <ul role="log" aria-live="polite" className="space-y-3">
                {messages.map((message, index) => (
                  <li
                    key={`${message.role}-${index}`}
                    className={
                      message.role === "user"
                        ? "ml-8 rounded-xl bg-brand-blue/20 px-3 py-2 text-sm text-text"
                        : "mr-8 rounded-xl bg-surface px-3 py-2 text-sm text-text-secondary"
                    }
                  >
                    <span className="sr-only">
                      {message.role === "user" ? "You" : "NZVEDAZ Assistant"}:{" "}
                    </span>
                    <span className="whitespace-pre-wrap break-words">{message.content}</span>
                  </li>
                ))}
              </ul>
            )}

            {isLoading && (
              <p aria-live="polite" className="text-xs text-text-muted">
                Thinking...
              </p>
            )}

            {error && (
              <p role="alert" className="text-sm leading-relaxed text-negative">
                {error}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-border p-3">
            <input
              ref={inputRef}
              aria-label="Ask a question"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              disabled={isLoading}
              maxLength={MAX_CHAT_MESSAGE_LENGTH}
              placeholder="Ask about crypto or NZVEDAZ..."
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 text-sm text-text placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal disabled:opacity-60"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={isLoading || !input.trim()}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white transition hover:bg-brand-blue/90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
            >
              <Send aria-hidden="true" className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      <button
        ref={toggleRef}
        type="button"
        aria-label={isOpen ? "Close chat assistant" : "Open chat assistant"}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue text-white shadow-lg transition hover:bg-brand-blue/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      >
        {isOpen ? (
          <X aria-hidden="true" className="h-5 w-5" />
        ) : (
          <MessageCircle aria-hidden="true" className="h-6 w-6" />
        )}
      </button>
    </div>
  );
}
