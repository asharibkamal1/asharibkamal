"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw, Trophy } from "lucide-react";
import { cn } from "@/shared/ui/primitives";

type Arch = "layered" | "clean" | "vertical" | "modular" | "micro";

const architectures: Record<Arch, { name: string; summary: string; when: string; watch: string; link?: string }> = {
  layered: {
    name: "Simple layered (N-tier)",
    summary: "Controllers → services → data access in one project.",
    when: "Small apps, prototypes and mostly-CRUD tools where speed of delivery matters most.",
    watch: "Business rules tend to leak into controllers as the app grows — refactor before it hurts.",
  },
  clean: {
    name: "Clean Architecture",
    summary: "Domain at the centre; Application, Infrastructure and API layers around it.",
    when: "Long-lived business systems with real rules (billing, tax, insurance, ERP) and several developers.",
    watch: "Don't add layers and abstractions you don't need — it can feel heavy for simple CRUD.",
    link: "/blog/clean-architecture-aspnet-core-practical-guide",
  },
  vertical: {
    name: "Vertical Slice Architecture",
    summary: "Organise code by feature (one folder per use case) instead of by technical layer.",
    when: "Fast-moving products shipping many independent features, where each feature can choose its own complexity.",
    watch: "Without conventions, slices drift apart — agree on shared patterns for validation and errors.",
  },
  modular: {
    name: "Modular monolith",
    summary: "One deployable app split into well-bounded modules with explicit contracts.",
    when: "Growing products with several teams or domains that aren't ready for microservices' operational cost.",
    watch: "Enforce module boundaries (no reaching into another module's database tables).",
  },
  micro: {
    name: "Microservices",
    summary: "Independently deployable services, each owning its data.",
    when: "Multiple teams that must deploy and scale parts of the system independently.",
    watch: "Distributed systems are hard: networking, data consistency, observability and DevOps cost go way up.",
  },
};

// Each answer adds points to architectures it suits.
const questions: { id: string; question: string; options: { label: string; points: Partial<Record<Arch, number>> }[] }[] = [
  {
    id: "team",
    question: "How big is the team working on it?",
    options: [
      { label: "Just me, or 2–3 developers", points: { layered: 2, vertical: 2, clean: 1 } },
      { label: "4–10 developers, one team", points: { clean: 2, vertical: 2, modular: 1 } },
      { label: "Several teams", points: { modular: 3, micro: 2 } },
    ],
  },
  {
    id: "complexity",
    question: "How complex are the business rules?",
    options: [
      { label: "Mostly CRUD forms and reports", points: { layered: 3, vertical: 1 } },
      { label: "Some real rules and workflows", points: { vertical: 2, clean: 2, modular: 1 } },
      { label: "Complex domain (tax, finance, insurance…)", points: { clean: 3, modular: 2 } },
    ],
  },
  {
    id: "lifetime",
    question: "How long will this system live?",
    options: [
      { label: "Prototype or under a year", points: { layered: 3, vertical: 1 } },
      { label: "A few years", points: { vertical: 2, clean: 2 } },
      { label: "5+ years, constantly evolving", points: { clean: 2, modular: 2, micro: 1 } },
    ],
  },
  {
    id: "deploy",
    question: "Do parts need to deploy or scale independently?",
    options: [
      { label: "No — one app is fine", points: { layered: 1, clean: 1, vertical: 1, modular: 1 } },
      { label: "Maybe later", points: { modular: 3, clean: 1 } },
      { label: "Yes, today", points: { micro: 4 } },
    ],
  },
  {
    id: "velocity",
    question: "What matters most right now?",
    options: [
      { label: "Shipping features as fast as possible", points: { vertical: 3, layered: 2 } },
      { label: "Long-term maintainability", points: { clean: 3, modular: 1 } },
      { label: "Team independence", points: { modular: 2, micro: 2 } },
    ],
  },
];

export function PatternPicker() {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const complete = questions.every((q) => answers[q.id] !== undefined);

  const scores = (Object.keys(architectures) as Arch[])
    .map((a) => ({
      arch: a,
      score: questions.reduce((sum, q) => sum + (answers[q.id] !== undefined ? q.options[answers[q.id]].points[a] ?? 0 : 0), 0),
    }))
    .sort((x, y) => y.score - x.score);
  const [best, runnerUp] = scores;

  return (
    <div className="space-y-6">
      {questions.map((q, qi) => (
        <fieldset key={q.id} className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <legend className="sr-only">{q.question}</legend>
          <p className="font-semibold" aria-hidden="true">
            {qi + 1}. {q.question}
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {q.options.map((o, oi) => {
              const selected = answers[q.id] === oi;
              return (
                <label
                  key={o.label}
                  className={cn(
                    "cursor-pointer rounded-xl border p-3 text-sm transition-colors",
                    selected ? "border-brand-2 bg-brand-2/10 font-medium" : "border-border hover:border-brand-2/50",
                  )}
                >
                  <input type="radio" name={q.id} className="sr-only" checked={selected} onChange={() => setAnswers({ ...answers, [q.id]: oi })} />
                  {o.label}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div aria-live="polite">
        {complete ? (
          <div className="bg-gradient-brand relative overflow-hidden rounded-3xl p-8 text-white">
            <div className="grid-pattern absolute inset-0 opacity-20" aria-hidden="true" />
            <div className="relative">
              <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-white/80">
                <Trophy className="size-4" /> Recommended
              </p>
              <h2 className="mt-2 text-3xl font-extrabold">{architectures[best.arch].name}</h2>
              <p className="mt-2 text-white/90">{architectures[best.arch].summary}</p>
              <p className="mt-4">
                <strong>Best when:</strong> {architectures[best.arch].when}
              </p>
              <p className="mt-2">
                <strong>Watch out:</strong> {architectures[best.arch].watch}
              </p>
              <p className="mt-4 text-sm text-white/80">
                Runner-up: <strong>{architectures[runnerUp.arch].name}</strong> — {architectures[runnerUp.arch].when}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {architectures[best.arch].link && (
                  <Link href={architectures[best.arch].link!} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-white/90">
                    Read the guide <ArrowRight className="size-4" />
                  </Link>
                )}
                <button type="button" onClick={() => setAnswers({})} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold hover:bg-white/10">
                  <RotateCcw className="size-4" /> Start over
                </button>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-center text-sm text-muted">
            Answer all {questions.length} questions to see your recommendation ({Object.keys(answers).length}/{questions.length}).
          </p>
        )}
      </div>
    </div>
  );
}
