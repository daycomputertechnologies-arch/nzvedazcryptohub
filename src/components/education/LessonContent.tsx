import type { LessonBlock } from "@/content/learn/types";
import { cn } from "@/lib/utils";

export function LessonContent({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <div className="space-y-5">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading":
            return (
              <h2 key={index} className="pt-4 text-2xl font-semibold tracking-tight text-text">
                {block.text}
              </h2>
            );
          case "list":
            return (
              <ul key={index} className="list-disc space-y-2 pl-6 text-base leading-relaxed text-text-secondary">
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            );
          case "callout":
            return (
              <aside
                key={index}
                className={cn(
                  "rounded-2xl border p-5",
                  block.tone === "warning"
                    ? "border-warning/40 bg-warning/10"
                    : "border-brand-blue/40 bg-brand-blue/10",
                )}
              >
                {block.title ? (
                  <p className="text-sm font-semibold text-text">{block.title}</p>
                ) : null}
                <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">{block.text}</p>
              </aside>
            );
          case "paragraph":
          default:
            return (
              <p key={index} className="text-base leading-relaxed text-text-secondary">
                {block.text}
              </p>
            );
        }
      })}
    </div>
  );
}
