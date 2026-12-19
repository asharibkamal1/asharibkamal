"use client";

import { useMemo, useSyncExternalStore } from "react";
import { Check, ExternalLink, RotateCcw } from "lucide-react";
import { cn } from "@/shared/ui/primitives";
import type { RoadmapStage } from "./roadmap";

const STORAGE_KEY = "roadmap-2026-done";
const CHANGE_EVENT = "roadmap-progress-change";

// Progress lives in localStorage; useSyncExternalStore keeps React in sync with it (and other tabs).
function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}
const readSaved = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
};

const levelStyles = {
  Beginner: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  Intermediate: "bg-brand-1/15 text-brand-1",
  Advanced: "bg-brand-3/15 text-brand-3",
} as const;

/** Roadmap rendered on the server for SEO; ticking items is saved in this browser only. */
export function RoadmapChecklist({ stages, total }: { stages: RoadmapStage[]; total: number }) {
  const saved = useSyncExternalStore(subscribe, readSaved, () => "[]");
  const done = useMemo(() => {
    try {
      const list = JSON.parse(saved);
      return new Set<string>(Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : []);
    } catch {
      return new Set<string>();
    }
  }, [saved]);

  function update(next: Set<string>) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  function toggle(id: string) {
    const next = new Set(done);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    update(next);
  }

  const pct = Math.round((done.size / total) * 100);

  return (
    <div>
      <div className="sticky top-16 z-10 -mx-4 mb-8 border-b border-border bg-background/90 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="font-semibold">
            Your progress: {done.size} / {total} topics
          </span>
          <span className="flex items-center gap-3">
            <span className="text-gradient font-bold">{pct}%</span>
            {done.size > 0 && (
              <button type="button" onClick={() => update(new Set())} className="inline-flex items-center gap-1 text-xs text-muted hover:text-foreground">
                <RotateCcw className="size-3.5" /> Reset
              </button>
            )}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Roadmap progress">
          <div className="bg-gradient-brand h-full rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <ol className="space-y-10">
        {stages.map((stage, i) => {
          const stageDone = stage.items.filter((it) => done.has(it.id)).length;
          return (
            <li key={stage.id} id={stage.id} className="scroll-mt-40">
              <div className="flex flex-wrap items-center gap-3">
                <span className="bg-gradient-brand inline-flex size-9 items-center justify-center rounded-full text-sm font-bold text-white">{i + 1}</span>
                <h2 className="text-2xl font-bold">{stage.title}</h2>
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", levelStyles[stage.level])}>{stage.level}</span>
                <span className="text-xs text-muted">
                  {stageDone}/{stage.items.length}
                </span>
              </div>
              <p className="mt-2 text-muted">{stage.summary}</p>
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {stage.items.map((item) => {
                  const checked = done.has(item.id);
                  return (
                    <li key={item.id}>
                      <label
                        className={cn(
                          "flex h-full cursor-pointer gap-3 rounded-xl border bg-surface p-4 transition-colors",
                          checked ? "border-emerald-500/50 bg-emerald-500/5" : "border-border hover:border-brand-2/50",
                        )}
                      >
                        <input type="checkbox" className="peer sr-only" checked={checked} onChange={() => toggle(item.id)} />
                        <span
                          aria-hidden="true"
                          className={cn(
                            "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-md border peer-focus-visible:ring-2 peer-focus-visible:ring-brand-2",
                            checked ? "border-emerald-500 bg-emerald-500 text-white" : "border-border",
                          )}
                        >
                          {checked && <Check className="size-3.5" />}
                        </span>
                        <span className="min-w-0">
                          <span className={cn("block font-semibold", checked && "text-muted line-through")}>{item.title}</span>
                          <span className="mt-1 block text-sm leading-relaxed text-muted">{item.why}</span>
                          {item.link && (
                            <a
                              href={item.link.href}
                              {...(item.link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                              onClick={(e) => e.stopPropagation()}
                              className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-2 hover:underline"
                            >
                              {item.link.label} {item.link.href.startsWith("http") && <ExternalLink className="size-3.5" />}
                            </a>
                          )}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
