export const ASSISTANT_PROMPT_EVENT = "nzv:assistant-prompt";

export type AssistantPromptDetail = {
  prompt: string;
};

export function requestAssistantPrompt(prompt: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<AssistantPromptDetail>(ASSISTANT_PROMPT_EVENT, {
      detail: { prompt },
    }),
  );
}
