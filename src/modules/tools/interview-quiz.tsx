"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { cn } from "@/shared/ui/primitives";
import type { QuizQuestion } from "./quiz-data";

/** Deterministic shuffle (same order on server and client) so the correct answer isn't always in one spot. */
function seededOrder(id: string, n: number) {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const order = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const j = Math.abs(h) % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function InterviewQuiz({ questions }: { questions: QuizQuestion[] }) {
  const prepared = useMemo(
    () =>
      questions.map((q) => {
        const order = seededOrder(q.id, q.options.length);
        return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
      }),
    [questions],
  );
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = prepared[index];

  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.answer) setScore((s) => s + 1);
  }

  function next() {
    if (index + 1 >= prepared.length) setFinished(true);
    else {
      setIndex(index + 1);
      setPicked(null);
    }
  }

  function restart() {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  }

  if (finished) {
    const pct = Math.round((score / prepared.length) * 100);
    const verdict =
      pct >= 80 ? "Interview-ready on the fundamentals. 🎉" : pct >= 50 ? "Solid base — review the explanations you missed." : "Good start — work through the roadmap and try again.";
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-2">Your score</p>
        <p className="text-gradient mt-2 text-6xl font-extrabold">
          {score}/{prepared.length}
        </p>
        <p className="mt-3 text-lg">{verdict}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={restart} className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-semibold hover:border-brand-2/60">
            <RotateCcw className="size-4" /> Try again
          </button>
          <Link href="/free/dotnet-roadmap-2026" className="bg-gradient-brand inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110">
            Study with the roadmap <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          Question {index + 1} of {prepared.length} · <span className="font-medium text-brand-2">{q.topic}</span>
        </span>
        <span>Score: {score}</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div className="bg-gradient-brand h-full transition-all" style={{ width: `${(index / prepared.length) * 100}%` }} />
      </div>

      <h2 className="mt-6 text-xl font-bold leading-snug sm:text-2xl">{q.question}</h2>

      <ul className="mt-6 space-y-3">
        {q.options.map((opt, i) => {
          const isCorrect = picked !== null && i === q.answer;
          const isWrong = picked === i && i !== q.answer;
          return (
            <li key={opt}>
              <button
                type="button"
                onClick={() => choose(i)}
                disabled={picked !== null}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                  picked === null && "border-border hover:border-brand-2/60 hover:bg-surface-2",
                  isCorrect && "border-emerald-500 bg-emerald-500/10",
                  isWrong && "border-red-500 bg-red-500/10",
                  picked !== null && !isCorrect && !isWrong && "border-border opacity-60",
                )}
              >
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-semibold">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{opt}</span>
                {isCorrect && <CheckCircle2 className="size-5 shrink-0 text-emerald-500" />}
                {isWrong && <XCircle className="size-5 shrink-0 text-red-500" />}
              </button>
            </li>
          );
        })}
      </ul>

      {picked !== null && (
        <div className="mt-6" aria-live="polite">
          <p className="rounded-xl bg-surface-2 p-4 text-sm leading-relaxed">
            <span className="font-semibold">{picked === q.answer ? "Correct. " : "Not quite. "}</span>
            {q.explanation}
          </p>
          <button
            type="button"
            onClick={next}
            className="bg-gradient-brand mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110"
          >
            {index + 1 >= prepared.length ? "See my score" : "Next question"} <ArrowRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
