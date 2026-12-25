"use client";

import { useState } from "react";
import type { QuizQuestion } from "@/content/learn/types";
import { cn } from "@/lib/utils";

function Question({ question, index }: { question: QuizQuestion; index: number }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const correct = selected === question.answer;

  return (
    <fieldset className="rounded-2xl border border-border bg-surface/70 p-5">
      <legend className="px-1 text-sm font-semibold text-text">
        Question {index + 1}: {question.question}
      </legend>
      <div className="mt-3 space-y-2">
        {question.options.map((option, optionIndex) => (
          <label
            key={option}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition",
              selected === optionIndex
                ? "border-brand-blue/60 bg-brand-blue/10 text-text"
                : "border-border text-text-secondary hover:border-brand-blue/40",
            )}
          >
            <input
              type="radio"
              name={`question-${index}`}
              value={optionIndex}
              checked={selected === optionIndex}
              onChange={() => {
                setSelected(optionIndex);
                setChecked(false);
              }}
              className="mt-0.5 accent-[#3B82F6]"
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
      <button
        type="button"
        disabled={selected === null}
        onClick={() => setChecked(true)}
        className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-blue px-4 text-sm font-medium text-white transition hover:bg-brand-blue/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-50"
      >
        Check answer
      </button>
      {checked ? (
        <p
          role="status"
          className={cn("mt-3 text-sm", correct ? "text-positive" : "text-negative")}
        >
          {correct ? "Correct. " : "Not quite. "}
          {question.explanation}
        </p>
      ) : null}
    </fieldset>
  );
}

export function Quiz({ questions }: { questions: QuizQuestion[] }) {
  return (
    <section aria-labelledby="quiz-heading" className="mt-10">
      <h2 id="quiz-heading" className="text-sm font-semibold uppercase tracking-[0.18em] text-text-muted">
        Knowledge check
      </h2>
      <div className="mt-4 space-y-4">
        {questions.map((question, index) => (
          <Question key={question.question} question={question} index={index} />
        ))}
      </div>
    </section>
  );
}
